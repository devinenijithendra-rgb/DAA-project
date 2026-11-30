const form=document.getElementById("routeForm"),errorBox=document.getElementById("error"),resultsBox=document.getElementById("results");
let currentResults={}, graph=[], names=[], src=0,dst=0;
function parseGraph(){
  names=document.getElementById("locations").value.split(",").map(x=>x.trim());
  const rows=document.getElementById("matrix").value.trim().split(/\n/).map(r=>r.split(",").map(x=>Number(x.trim())));
  const n=names.length;
  if(n<2||names.some(x=>!x)||new Set(names).size!==n)throw Error("Enter at least two unique location names.");
  if(rows.length!==n||rows.some(r=>r.length!==n))throw Error("The distance matrix must have one square row and column per location.");
  if(rows.some((r,i)=>r.some((v,j)=>!Number.isFinite(v)||!Number.isInteger(v)||(i===j?v!==0:(v===0||v< -1)))))throw Error("Use 0 on the diagonal, positive distances for roads, and -1 for no direct road.");
  if(rows.some((r,i)=>r.some((v,j)=>v!==rows[j][i])))throw Error("This project expects a symmetric matrix (two-way roads).");
  if(n>9)throw Error("Use 9 locations or fewer so Brute Force can finish quickly.");
  graph=rows.map(r=>r.map(v=>v===-1?Infinity:v));
}
function fillSelects(){
 const a=document.getElementById("source"),b=document.getElementById("destination");
 a.innerHTML="";b.innerHTML="";
 names.forEach((n,i)=>{a.add(new Option(n,i));b.add(new Option(n,i));});
 b.value=String(names.length-1);
}
function routeResult(dist,path,visited=path){return {dist,path,visited};}
function dijkstra(){
 const n=names.length,d=Array(n).fill(Infinity),prev=Array(n).fill(-1),used=Array(n).fill(false),visited=[];
 d[src]=0;
 for(let k=0;k<n;k++){let u=-1;for(let i=0;i<n;i++)if(!used[i]&&(u<0||d[i]<d[u]))u=i;
 if(u<0||d[u]===Infinity)break;used[u]=true;visited.push(u);
 for(let v=0;v<n;v++)if(graph[u][v]!==Infinity&&d[u]+graph[u][v]<d[v]){d[v]=d[u]+graph[u][v];prev[v]=u;}}
 let path=[];if(d[dst]!==Infinity){for(let x=dst;x!==-1;x=prev[x]){path.unshift(x);if(x===src)break;}if(path[0]!==src)path=[];}
 return routeResult(d[dst],path,visited);
}
function bellmanFord(){
 const n=names.length,edges=[];for(let u=0;u<n;u++)for(let v=0;v<n;v++)if(graph[u][v]!==Infinity)edges.push([u,v,graph[u][v]]);
 const d=Array(n).fill(Infinity),prev=Array(n).fill(-1);d[src]=0;
 for(let i=0;i<n-1;i++){let changed=false;for(const [u,v,w] of edges)if(d[u]!==Infinity&&d[u]+w<d[v]){d[v]=d[u]+w;prev[v]=u;changed=true;}if(!changed)break;}
 let path=[];if(d[dst]!==Infinity){for(let x=dst;x!==-1;x=prev[x]){path.unshift(x);if(x===src)break;}if(path[0]!==src)path=[];}
 return routeResult(d[dst],path,Array.from(new Set(edges.filter(e=>d[e[0]]!==Infinity).map(e=>e[0]))));
}
function floydWarshall(){
 const n=names.length,d=graph.map(r=>r.slice()),next=Array.from({length:n},()=>Array(n).fill(-1));
 for(let i=0;i<n;i++){d[i][i]=0;for(let j=0;j<n;j++)if(i!==j&&d[i][j]!==Infinity)next[i][j]=j;}
 for(let k=0;k<n;k++)for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(d[i][k]+d[k][j]<d[i][j]){d[i][j]=d[i][k]+d[k][j];next[i][j]=next[i][k];}
 let path=[];if(next[src][dst]!==-1){let u=src;path=[u];while(u!==dst&&path.length<=n+1){u=next[u][dst];path.push(u);}}
 return routeResult(d[src][dst],path,Array.from({length:n},(_,i)=>i));
}
function bruteForce(){
 let best=Infinity,bestPath=[],visited=[];
 function dfs(u,cost,path,seen){visited.push(u);if(u===dst){if(cost<best){best=cost;bestPath=path.slice();}return;}
 for(let v=0;v<names.length;v++)if(graph[u][v]!==Infinity&&!seen.has(v)&&cost+graph[u][v]<best){seen.add(v);path.push(v);dfs(v,cost+graph[u][v],path,seen);path.pop();seen.delete(v);}}
 dfs(src,0,[src],new Set([src]));return routeResult(best,bestPath,Array.from(new Set(visited)));
}
const descriptions={
 dijkstra:{title:"Dijkstra's Algorithm",complexity:"O(V²)",steps:["Set the source distance to 0 and all other distances to infinity.","Choose the unvisited location with the smallest known distance.","Update the distances of its neighbouring locations.","Repeat until the destination is reached or no reachable location remains.","Trace previous locations backwards to build the shortest route."],code:`distance[source] = 0\nall other distances = INFINITY\n\nWHILE an unvisited location exists:\n    u = unvisited location with minimum distance\n    mark u as visited\n    FOR each neighbour v of u:\n        distance[v] = MIN(distance[v], distance[u] + road[u][v])\n\nRETURN shortest distance and route`,note:"Dijkstra is efficient for non-negative road distances. It is not suitable for graphs containing negative edge weights."},
 bellman:{title:"Bellman-Ford Algorithm",complexity:"O(V × E)",steps:["Set the source distance to 0 and all other distances to infinity.","List every road as an edge with a distance.","Relax every edge repeatedly for V − 1 rounds.","Stop early if a full round makes no changes.","Trace predecessor locations to build the route."],code:`distance[source] = 0\n\nREPEAT V - 1 times:\n    FOR each edge (u, v, weight):\n        IF distance[u] + weight < distance[v]:\n            distance[v] = distance[u] + weight\n            previous[v] = u\n\nRETURN shortest distance and route`,note:"Bellman-Ford supports negative edge weights and can detect negative cycles. This delivery example uses positive road distances."},
 floyd:{title:"Floyd-Warshall Algorithm",complexity:"O(V³)",steps:["Start with the distance matrix.","Treat each location in turn as an intermediate location.","Check whether travelling through it gives a shorter path for every pair.","Store the improved distances and next location.","Reconstruct the route from the next-location table."],code:`distance = road matrix\n\nFOR k = 0 TO V - 1:\n    FOR i = 0 TO V - 1:\n        FOR j = 0 TO V - 1:\n            distance[i][j] = MIN(\n                distance[i][j],\n                distance[i][k] + distance[k][j]\n            )\n\nRETURN distance[source][destination]`,note:"Floyd-Warshall calculates shortest paths between all pairs of locations, making it useful when many route queries are needed."},
 brute:{title:"Brute Force (All Simple Paths)",complexity:"O(V!) worst case",steps:["Start at the warehouse.","Explore every road to an unvisited neighbouring location.","Continue until the destination is reached.","Add the road distances along each complete route.","Keep the route with the smallest total distance."],code:`bestDistance = INFINITY\n\nFUNCTION explore(current, distance, path, visited):\n    IF current == destination:\n        update best route if distance is smaller\n        RETURN\n    FOR each unvisited neighbour:\n        explore(neighbour, distance + road distance,\n                updated path and visited set)\n\nexplore(source, 0, [source], {source})\nRETURN best route`,note:"Brute Force checks all simple paths and guarantees the shortest route, but the number of paths grows rapidly. It is intended for small networks."}
};
function showAlgorithm(key){
 const d=descriptions[key],r=currentResults[key];
 document.getElementById("algorithmTitle").textContent=d.title;
 document.getElementById("complexity").textContent="Time: "+d.complexity;
 const list=document.getElementById("steps");list.replaceChildren();
 d.steps.forEach(s=>{const li=document.createElement("li");li.textContent=s;list.appendChild(li);});
 document.getElementById("algorithmCode").textContent=d.code;
 document.getElementById("distance").textContent=Number.isFinite(r.dist)?r.dist+" km":"No route";
 document.getElementById("route").textContent=r.path.length?r.path.map(i=>names[i]).join(" → "):"Not found";
 document.getElementById("visited").textContent=r.visited.map(i=>names[i]).join(", ")||"None";
 document.getElementById("note").textContent=d.note;
 document.querySelectorAll(".tab").forEach(t=>{const active=t.dataset.algorithm===key;t.classList.toggle("active",active);t.setAttribute("aria-selected",String(active));});
}
document.getElementById("locations").addEventListener("input",()=>{try{parseGraph();fillSelects();}catch(e){}});
form.addEventListener("submit",e=>{
 e.preventDefault();errorBox.textContent="";
 try{parseGraph();fillSelects();src=Number(document.getElementById("source").value);dst=Number(document.getElementById("destination").value);
 if(src===dst)throw Error("Choose different start and destination locations.");
 currentResults={dijkstra:dijkstra(),bellman:bellmanFord(),floyd:floydWarshall(),brute:bruteForce()};
 document.getElementById("inputSummary").textContent=names[src]+" → "+names[dst]+" · "+names.length+" locations";
 resultsBox.classList.remove("hidden");showAlgorithm("dijkstra");resultsBox.scrollIntoView({behavior:"smooth",block:"start"});
 }catch(err){resultsBox.classList.add("hidden");errorBox.textContent=err.message;}
});
document.querySelectorAll(".tab").forEach(t=>t.addEventListener("click",()=>showAlgorithm(t.dataset.algorithm)));
try{parseGraph();fillSelects();}catch(e){}