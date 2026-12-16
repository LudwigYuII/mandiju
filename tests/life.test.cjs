const test=require("node:test"),assert=require("node:assert/strict");
const {valid,items}=require("../app/life/room.ts");
const {teas,cups,tea,matchTea}=require("../app/life/tea.ts");
test("Study saves only bounded object coordinates",()=>{
const room=items.map((_,kind)=>({kind,x:50,y:50,size:100}));
assert(valid(room.slice(0,18)));assert(valid(room.slice(18)));assert(valid([]));assert(!valid([...room,...room]));
for(const bad of [{x:105},{y:-1},{size:0},{kind:99},{kind:1.3}])assert(!valid([{...room[0],...bad}]))
})
test("All tea sets can be reopened from their invitation",()=>{
teas.forEach((_,i)=>cups.forEach((_,j)=>{const code=""+i+j;assert.equal(matchTea(tea(code).title),code)}))
assert.equal(tea("00extra"),null);assert.equal(matchTea("普通雅集"),"")
})
