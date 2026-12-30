"""Build fixed wheels, connected grids and their offline bonus dictionary."""
import random,itertools,json

from collections import Counter
from pathlib import Path
def layout(words):
    cells={}
    budget=60
    def place(i):
        nonlocal budget
        budget-=1
        if budget<0:return False
        if i==len(words):return True
        w=words[i]
        options=[]
        for (x,y),(v,axis) in cells.items():
            if axis==2:continue
            dx,dy=axis,1-axis
            for k,ch in enumerate(w):
                if v!=ch:continue
                a,b=x-k*dx,y-k*dy
                points=[(a+j*dx,b+j*dy) for j in range(len(w))]
                if (a-dx,b-dy) in cells or (a+len(w)*dx,b+len(w)*dy) in cells:continue
                for j,(xx,yy) in enumerate(points):
                    if (xx,yy) in cells:
                        if cells[xx,yy]!=(w[j],axis):break
                    elif (xx+dy,yy+dx) in cells or (xx-dy,yy-dx) in cells:break
                else:
                    xs,ys=zip(*list(cells),*points)
                    width,height=max(xs)-min(xs)+1,max(ys)-min(ys)+1
                    if width<=14 and height<=13:options.append((width*height,points,dy))
        for _,points,axis in sorted(options)[:8]:
            before=cells.copy()
            for p,c in zip(points,w):cells[p]=(c,2 if p in cells else axis)
            if place(i+1):return True
            cells.clear();cells.update(before)
        return False
    for x,c in enumerate(words[0]):cells[x,0]=(c,0)
    if place(1):
        xs,ys=zip(*cells)
        return [''.join(cells.get((x,y),('.',))[0] for x in range(min(xs),max(xs)+1)) for y in range(min(ys),max(ys)+1)]



dictionary={w.upper() for w in json.load(open('node_modules/an-array-of-english-words/index.json')) if 3<=len(w)<=6 and w.isalpha()}
answers=Path('content/answers.txt').read_text().splitlines()
out=[]
bonus=set()
for i,line in enumerate(answers):
    words=line.split()
    words=[w.upper() for w in words]
    rng=random.Random(i)
    assert len(words)==len(set(words))>=10 and all(3<=len(w)<=6 for w in words),words
    rack=words[0]
    assert len(rack)<=6 and all(w in dictionary and not (Counter(w)-Counter(rack)) for w in words),words
    for attempt in range(1800):
        order=words.copy()
        rng.shuffle(order)
        for j in range(1,len(order)):
            k=next((k for k in range(j,len(order)) if set(order[k]).intersection("".join(order[:j]))),j)
            order[j],order[k]=order[k],order[j]
        grid=layout(order)
        if grid:break
    if not grid:print("failed",i,words,flush=True); continue
    tiles=list(rack)
    while ''.join(tiles) in words:rng.shuffle(tiles)
    for n in range(3,len(rack)+1):
        bonus.update(''.join(x) for x in itertools.permutations(rack,n) if ''.join(x) in dictionary)
    out.append(dict(grid=grid,rack=''.join(tiles),targets=words))
assert len(out)==120
Path('content/words.json').write_text(json.dumps(out,indent=1)+'\n')
Path('content/bonus.json').write_text(json.dumps(sorted(bonus))+'\n')
