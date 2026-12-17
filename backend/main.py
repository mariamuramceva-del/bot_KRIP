import os, json, uuid, random, asyncio
from datetime import datetime, timezone
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="KRIP Bunker API")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=False, allow_methods=["*"], allow_headers=["*"])

ROOMS = {}
LOCK = asyncio.Lock()
CARDS = {
 "Профессия":["Врач","Инженер","Спасатель","Агроном","Пилот","Учитель","Электрик","Повар","Строитель","Биолог","Ветеринар","Механик"],
 "Здоровье":["Полностью здоров","Астма","Сильная аллергия","Проблемы со зрением","Крепкий иммунитет","Старая травма"],
 "Хобби":["Садоводство","Ремонт техники","Рыбалка","Кулинария","Первая помощь","Радиотехника"],
 "Багаж":["Аптечка","Рация","Набор инструментов","Семена растений","Фильтр для воды","Карта местности"],
 "Факт":["Знает местность","Умеет добывать воду","Спокойно действует в кризис","Был в экспедиции","Знает несколько языков"],
 "Фобия":["Темнота","Высота","Замкнутые пространства","Одиночество","Насекомые"]
}
CATEGORIES=list(CARDS)
SCENARIOS=["Глобальное отключение энергосистем и экстремальный холод.","Неизвестная эпидемия: ресурсы ограничены.","Падение метеорита изменило климат планеты.","Наводнение затопило большую часть суши.","Токсичный смог сделал поверхность опасной."]
def public_room(room):
    return {"code":room["code"],"host":room["host"],"status":room["status"],"round":room["round"],"scenario":room["scenario"],"players":[{"id":p["id"],"name":p["name"],"online":p["online"],"out":p["out"],"revealed":p["revealed"]} for p in room["players"].values()],"events":room["events"][-15:]}
def private_player(room, pid):
    p=room["players"].get(pid)
    if not p:return None
    return {"id":p["id"],"name":p["name"],"cards":p["cards"]}
async def broadcast(code):
    room=ROOMS.get(code)
    if not room:return
    state=public_room(room)
    stale=[]
    for pid, sockets in list(room["sockets"].items()):
        msg={"type":"state","room":state,"me":private_player(room,pid)}
        for ws in list(sockets):
            try: await ws.send_json(msg)
            except: stale.append((pid,ws))
    for pid,ws in stale:
        room["sockets"].get(pid,set()).discard(ws)
def event(room, text):
    room["events"].append({"text":text,"at":datetime.now(timezone.utc).isoformat()})
@app.get("/health")
async def health(): return {"ok":True,"service":"krip-bunker"}
@app.post("/api/rooms")
async def create_room(payload:dict):
    name=str(payload.get("name","Игрок")).strip()[:24] or "Игрок"
    pid=str(payload.get("playerId") or uuid.uuid4().hex)
    code=uuid.uuid4().hex[:6].upper()
    cards=[]
    for category, values in CARDS.items():
        cards.append({"type":category,"value":random.choice(values),"open":False})
    random.shuffle(cards)
    async with LOCK:
        room={"code":code,"host":pid,"status":"lobby","round":0,"scenario":random.choice(SCENARIOS),"players":{},"sockets":{},"events":[]}
        room["players"][pid]={"id":pid,"name":name,"cards":cards,"online":False,"out":False,"revealed":[]}
        ROOMS[code]=room
        event(room,f"{name} создал комнату")
    return {"code":code,"playerId":pid,"invite":f"/?room={code}"}
@app.post("/api/rooms/{code}/join")
async def join_room(code:str,payload:dict):
    code=code.upper(); name=str(payload.get("name","Игрок")).strip()[:24] or "Игрок"
    pid=str(payload.get("playerId") or uuid.uuid4().hex)
    async with LOCK:
        room=ROOMS.get(code)
        if not room: raise HTTPException(404,"Комната не найдена")
        if pid not in room["players"]:
            if len(room["players"])>=12: raise HTTPException(409,"В комнате максимум 12 игроков")
            cards=[{"type":cat,"value":random.choice(vals),"open":False} for cat,vals in CARDS.items()]
            random.shuffle(cards)
            room["players"][pid]={"id":pid,"name":name,"cards":cards,"online":False,"out":False,"revealed":[]}
            event(room,f"{name} присоединился к игре")
    await broadcast(code)
    return {"code":code,"playerId":pid}
@app.websocket("/ws/{code}/{pid}")
async def websocket_room(ws:WebSocket,code:str,pid:str):
    code=code.upper(); await ws.accept()
    room=ROOMS.get(code)
    if not room or pid not in room["players"]:
        await ws.send_json({"type":"error","message":"Комната или игрок не найдены"}); await ws.close(); return
    room["sockets"].setdefault(pid,set()).add(ws); room["players"][pid]["online"]=True
    event(room,f"{room['players'][pid]['name']} в сети")
    await broadcast(code)
    try:
        while True:
            data=await ws.receive_json(); action=data.get("action")
            room=ROOMS.get(code)
            if not room or pid not in room["players"]: break
            player=room["players"][pid]
            if action=="rename":
                player["name"]=str(data.get("name","Игрок")).strip()[:24] or player["name"]
            elif action=="start" and pid==room["host"] and room["status"]=="lobby" and len(room["players"])>=2:
                room["status"]="playing"; room["round"]=1; event(room,"Игра началась. Первый раунд: профессии.")
            elif action=="reveal":
                if room["status"]!="playing": continue
                category=data.get("category")
                card=next((c for c in player["cards"] if c["type"]==category),None)
                if card and not card["open"]:
                    card["open"]=True; player["revealed"].append(category)
                    event(room,f"{player['name']} раскрыл карту «{category}»")
            elif action=="next_round" and pid==room["host"] and room["status"]=="playing":
                room["round"]=min(5,room["round"]+1); event(room,f"Начался раунд {room['round']}")
            elif action=="vote" and room["status"]=="playing":
                target=str(data.get("target",""))
                if target in room["players"] and target!=pid and not room["players"][target]["out"]:
                    room["players"][target]["out"]=True
                    event(room,f"{player['name']} проголосовал против {room['players'][target]['name']}")
            elif action=="chat":
                msg=str(data.get("text","")).strip()[:300]
                if msg:event(room,f"{player['name']}: {msg}")
            await broadcast(code)
    except WebSocketDisconnect: pass
    finally:
        room=ROOMS.get(code)
        if room:
            room["sockets"].get(pid,set()).discard(ws)
            if not room["sockets"].get(pid): room["players"].get(pid,{}).update({"online":False})
            await broadcast(code)
