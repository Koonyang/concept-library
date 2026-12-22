"""글 기법 참고용: 원신 게임 내 책(Project Amber, gi.yatta.moe) 한국어 본문을 **스크래치패드에** 받는다.
저장소에 넣지 않는다(남의 저작물, 공개 저장소). 기법 정리는 docs/writing-craft.md 에만.
쓰기: python3 -I tools/ref/amber-fetch.py <받을 폴더>   (gi.yatta.moe 허용 필요, 약 25분, 1262권·약 100만 자)
읽기: <폴더>/books/<책id>.json  → volume[].text. 목록은 <폴더>/list.json."""
import json,os,subprocess,sys,time
D=sys.argv[1]; os.makedirs(D+"/books",exist_ok=True)
def get(u):
    for i in range(4):
        try: return json.loads(subprocess.run(["curl","-s","-m","30",u],capture_output=True,timeout=40).stdout)
        except Exception: time.sleep(2**i)
    return None
if not os.path.exists(D+"/list.json"): json.dump(get("https://gi.yatta.moe/api/v2/kr/book"),open(D+"/list.json","w"),ensure_ascii=False)
items=json.load(open(D+"/list.json"))["data"]["items"]
for bid in items:
    out=f"{D}/books/{bid}.json"
    if os.path.exists(out): continue
    b=get(f"https://gi.yatta.moe/api/v2/kr/book/{bid}"); time.sleep(0.2)
    if not b or "data" not in b: continue
    b=b["data"]
    for v in b.get("volume",[]):
        t=get(f"https://gi.yatta.moe/api/v2/kr/readable/Book{v['storyId']}"); time.sleep(0.2)
        v["text"]=t.get("data") if t and t.get("response")==200 else None
    json.dump(b,open(out,"w"),ensure_ascii=False)
print("done",len(os.listdir(D+"/books")))
