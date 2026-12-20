import json,sys,glob
fs=sys.argv[1:] or glob.glob('geo.*.json')
A=None
def add(a,b):
    if isinstance(a,dict):
        for k,v in b.items(): a[k]=add(a.get(k,0 if not isinstance(v,(dict,list)) else type(v)()),v) if k in a else v
        return a
    if isinstance(a,list): return [x+y for x,y in zip(a,b)] if a else b
    return a+b
for f in fs:
    d=json.load(open(f)); A=d if A is None else [add(x,y) for x,y in zip(A,d)]
for s,X in enumerate(A):
    n=X['stages']; tot=sum(X['battles'].values())
    avgb=sum(int(k)*v for k,v in X['battles'].items())/tot
    print(f"STAGE {s+1}: {n} stage-plays, battles avg {avgb:.2f}", {k:f"{100*v/tot:.0f}%" for k,v in sorted(X['battles'].items())})
    c=X['cont']; ct=sum(c.values()) or 1
    print(f"  extra battles caused by: someone moved {100*c['moved']/ct:.0f}%, only a death {100*c['deathOnly']/ct:.0f}%, only HP change {100*c['hpOnly']/ct:.0f}%  (n={ct})")
    fk=X['freshKind']; ft=sum(fk.values()) or 1
    print("  newly lit ability by condition type:", {k:f"{100*v/ft:.0f}%" for k,v in fk.items()}, f"| owner itself moved: {100*X['freshOwnerMoved']/max(1,X['fresh']):.0f}%")
    print(f"  in-battle moves (push/pull/dash) per stage: {X['inBattleMoves']/n:.1f}")
    print(f"  champions re-placed: {100*X['movedUnits']/X['alive']:.0f}% | AP left unspent: {100*X['apLeft']/X['apMax']:.0f}%")
    print(f"  abilities fired per stage: {X['fired']/n:.1f}; by champions that did not move: {100*X['firedStill']/max(1,X['fired']):.0f}% (already lit where they stood: {100*X['firedStillLitAtStart']/max(1,X['fired']):.0f}%)")
    print(f"  lit at battle 1 — AI placement: {100*X['lit1']/X['unl1']:.0f}%  random placement: {100*X['litR']/X['unlR']:.0f}%")
    rows=sorted(X['condRnd'].items(), key=lambda kv:-kv[1][1])
    print("  condition lit rate, AI vs random:", ", ".join(f"{k} {100*X['condAct'].get(k,[0,1])[0]/max(1,X['condAct'].get(k,[0,1])[1]):.0f}/{100*v[0]/v[1]:.0f}" for k,v in rows))
