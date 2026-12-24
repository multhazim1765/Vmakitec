// Run from web/ on Node 22.13+ after npm ci. No network, credentials, or persistent database.
// Real route handlers, Zod schemas and role checks. Replace only session lookup and DB transport.
const {DatabaseSync} = require("node:sqlite");
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const ts = require("typescript");
const db = new DatabaseSync(":memory:");
db.function("FIELD", { varargs: true }, (x,...rest) => rest.indexOf(x) + 1);
db.function("NOW", () => new Date().toISOString());
db.exec(`
CREATE TABLE user(id TEXT PRIMARY KEY, name TEXT, role TEXT, clientId INTEGER,
  title TEXT, isActive INT DEFAULT 1, archived_at TEXT, reporting_manager_id TEXT);
CREATE TABLE clients(id INTEGER PRIMARY KEY, company_name TEXT,contact_name TEXT,email TEXT,phone TEXT,
  industry TEXT,location TEXT,status TEXT,notes TEXT,created_at TEXT);
CREATE TABLE activity_logs(actor_id TEXT,actor_role TEXT,action TEXT,entity_type TEXT,entity_id TEXT, metadata TEXT);
CREATE TABLE leads(email TEXT);
CREATE TABLE manager_team_members(manager_id TEXT,member_id TEXT);
CREATE TABLE project_members(project_id INT,user_id TEXT,member_role TEXT,assigned_by TEXT, PRIMARY KEY(project_id,user_id));
CREATE TABLE internal_projects(id INTEGER PRIMARY KEY,project_ref TEXT,client_id INT,name TEXT,service_category TEXT,
 priority TEXT,status TEXT,manager_id TEXT,due_date TEXT,summary TEXT,client_summary TEXT,progress_percent INT DEFAULT 0,
 start_date TEXT,created_at TEXT);
CREATE TABLE tasks(id INTEGER PRIMARY KEY,project_id INTEGER,title TEXT,description TEXT,assigned_to TEXT,
 priority TEXT,status TEXT,due_date TEXT,created_by TEXT,created_at TEXT);
CREATE TABLE project_previews(id INTEGER PRIMARY KEY,project_id INT,title TEXT,preview_type TEXT,version TEXT,description TEXT,
 preview_url TEXT,submitted_by TEXT,approval_status TEXT,is_client_visible INT,published_at TEXT,reviewed_by TEXT,created_at TEXT);
CREATE TABLE project_revisions(id INTEGER PRIMARY KEY,revision_ref TEXT,project_id INT,requested_by TEXT,title TEXT,
 description TEXT,status TEXT,created_at TEXT);
CREATE TABLE notifications(user_id TEXT,title TEXT,body TEXT,link_url TEXT,type TEXT);
INSERT INTO user(id,name,role,clientId) VALUES
 ('o','Owner','owner',NULL),('m','Manager','project_manager',NULL),('m2','Manager Two','project_manager',NULL),
 ('e','Employee','employee',NULL),('e2','Second','employee',NULL),('c','Client','client',1),('c2','Second client','client',2),
 ('unlinked','No client','client',NULL);
INSERT INTO clients(id,company_name,email,status) VALUES(1,'Company A','a@example.invalid','active'),(2,'Company B','b@example.invalid','active');
INSERT INTO internal_projects(id,name,client_id,manager_id,status) VALUES (1,'Project A',1,'m','planning'),(2,'Project B',2,'m2','planning');
INSERT INTO tasks(id,project_id,assigned_to,status,title) VALUES (1,1,'e','todo','Design'),(2,2,'e2','todo','Other');
INSERT INTO project_previews(id, project_id,title,is_client_visible,approval_status) VALUES(1,1,'Design',0,'pending'),(2,2,'Other',1,'approved');
`);
const execute = async (sql,args=[]) => {
  const stmt = db.prepare(sql.replace(/ FOR UPDATE/g,""));
  if (/^\s*SELECT/i.test(sql)) return [stmt.all(...args)];
  const result=stmt.run(...args);
  return [{insertId: Number(result.lastInsertRowid), affectedRows:result.changes}];
};
const pool = {execute,query:execute,getConnection:async()=>pool, beginTransaction:async()=>db.exec('BEGIN'),
  commit:async()=>db.exec('COMMIT'),rollback:async()=>db.exec('ROLLBACK'),release:()=>{}};
let actor;
const src=path.resolve("src");
const modules=new Map([
  [path.join(src,'lib/db'),{getPool:()=>pool,isDatabaseConfigured:()=>true}],
  [path.join(src,'lib/auth'),{auth:{api:{getSession:async()=>actor ? {user:{id:actor,name:actor,role:"owner"}}:null}}}],
  ['next/headers',{headers:async()=>new Headers()}]
]);
function load(id) {
  if(modules.has(id)) return modules.get(id);
  if (!id.startsWith(src+path.sep)) return require(id);
  const code=ts.transpileModule(fs.readFileSync(id+".ts","utf8"),{compilerOptions:{
    target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true
  }}).outputText;
  const exports={};
  modules.set(id,exports);
  new Function("exports","require",code)(exports, key=>load(key.startsWith("@/") ? path.join(src,key.slice(2))
    : key.startsWith(".") ? path.resolve(path.dirname(id),key):key));
  return exports;
}
let count=0;
async function call(who,route,method,data,status) {
  actor=who;
  const handler=load(path.join(src,'app/api/portal',route,'route'))[method];
  const res=await handler(new Request("http://localhost/api/portal/"+route,{
    method,body:method==="GET"?undefined:JSON.stringify(data),headers:{"content-type":"application/json"}
  }));
  const body=await res.json();
  assert.equal(res.status,status,who+" "+method+" "+route+" "+JSON.stringify(data)+" got "+JSON.stringify(body));
  count++;
  return body;
}
const read = (who,route)=>call(who,route,"GET",null,200);
const stat=(v)=>db.prepare("SELECT progress_percent AS progress FROM internal_projects WHERE id=?").get(v).progress;
const preview={projectId:1,title:"Updated design",previewUrl:"https://example.invalid/preview"};
const revise={projectId:1,title:"Change heading",description:"Use our short name"};
const create={companyName:"Studio",contactName:"Test owner",email:"test@example.invalid"};
async function main(){
 const actions=[
   ["clients","POST",create,"om"],
   ["projects","POST",{name:"Website",clientId:1},"om"],
   ["tasks","POST",{projectId:1,title:"Implement page"},"om"],
   ["tasks","PATCH",{id:1,assignedTo:"m"},"om"],
   ["tasks","PATCH",{id:1,status:"in_progress"},"ome"],
   ["tasks","PATCH",{id:1,status:"review"},"ome","in_progress"],
   ["tasks","PATCH",{id:1,status:"done"},"om","review"],
   ["previews","POST",preview,"ome"],
   ["previews","PATCH",{id:1,approvalStatus:"approved",isClientVisible:true},"om"],
   ["projects","GET",{},"omec"],
   ["revisions","POST",revise,"omc"],
   ["projects","PATCH",{id:1,status:"in_progress"},"om"]
 ];
 for(const [route,method,data,allowed,start] of actions){
   for(const who of ["o","m","e","c"]){
     db.prepare("UPDATE tasks SET status=?,assigned_to='e' WHERE id=1").run(start||"todo");
     const body={...data};
     if(route==="clients") body.email=who+"@example.invalid";
     const result=await call(who,route,method,body,allowed.includes(who)?(method==="POST"?201:200):403);
     if(method==="GET"){
       const ids=result.projects.map(p=>p.id);
       assert.ok(ids.includes(1));
       assert.equal(ids.includes(2),who==="o");
       if(["e","c"].includes(who)) assert.ok(!("summary" in result.projects[0]));
     }
   }
 }
 console.log("[portal] All 48 checks passed (12 actions x 4 roles)");
 for(const r of ["tasks","projects","previews","clients","team","revisions"])await call(null,r,"GET",null,401);
 await call("c","tasks","GET",null,403);
 await call("c2","revisions","POST",revise,403);
 await call("m2","revisions","POST",revise,403);
 await call("e2","previews","POST",preview,403);
 await call("m2","previews","PATCH",{id:1,approvalStatus:"approved",isClientVisible:true},403);
 await call("m2","projects","PATCH",{id:1,status:"on_hold"},403);
 await call("m2","projects","POST",{clientId:1,name:"Wrong team"},403);
 await call("m2","tasks","POST",{projectId:1,title:"Wrong project"},403);
 await call("m2","tasks","PATCH",{id:1,status:"done"},403);
 await call("e","tasks","PATCH",{id:2,status:"in_progress"},403);
 await call("e","tasks","PATCH",{id:1,status:"in_progress",assignedTo:"e2"},403);
 await call("o","tasks","PATCH",{id:1,assignedTo:"c"},403);
 await call("m","tasks","PATCH",{id:1,status:"done"},409);
 assert.deepEqual((await read("unlinked","projects")).projects,[]);
 assert.deepEqual((await read("e2","previews")).previews.map(x=>x.id),[2]);
 assert.deepEqual((await read("m2","tasks")).tasks.map(x=>x.id),[2]);
 assert.deepEqual((await read("m2","revisions")).revisions,[]);
 assert.equal((await read("c","previews")).previews.length,1);
 assert.equal((await read("m2","clients")).clients.length,1);
 db.exec("UPDATE user SET isActive=0 WHERE id='e2'");
 await call("e2","projects","GET",null,401);
 await call("m","tasks","PATCH",{id:1,assignedTo:"e2"},403);
 db.exec("UPDATE user SET isActive=1,reporting_manager_id='m2' WHERE id='e2'");
 await call("m","tasks","PATCH",{id:1,assignedTo:"e2"},403);
 const customer = await call("m","clients","POST",{...create,email:"new@example.invalid"},201);
 const {id:pid}=await call("m","projects","POST",{name:"New project",clientId:customer.id},201);
 const {id}=await call("m","tasks","POST",{projectId:pid,title:"Homepage",assignedTo:"e"},201);
 assert.ok((await read("e","projects")).projects.some(p=>p.id===pid));
 await call("e","tasks","PATCH",{id,status:"in_progress"},200);
 await call("e","tasks","PATCH",{id,status:"review"},200);
 assert.equal(stat(pid),0);
 await call("m","tasks","PATCH",{id,status:"done"},200);
 assert.equal(stat(pid),100);
 await call("e","tasks","PATCH",{id,status:"in_progress"},403);
 await call("m","tasks","PATCH",{id,status:"todo"},200);
 await call("o","tasks","PATCH",{id,assignedTo:"e2"},200);
 assert.ok(!(await read("e","projects")).projects.some(p=>p.id===pid));
 assert.ok((await read("e2","projects")).projects.some(p=>p.id===pid));
 await call("e","previews","POST",{...preview,projectId:pid},403);
 const draft=await call("e","previews","POST",preview,201);
 assert.ok(!(await read("c","previews")).previews.some(p=>p.id===draft.id));
 await call("m","previews","PATCH",{id:draft.id,approvalStatus:"approved",isClientVisible:true},200);
 assert.ok((await read("c","previews")).previews.some(p=>p.id===draft.id));
 console.log("[portal] "+count+" requests verified including cross-team isolation, deactivation, reassignment, approval, progress and publication.");
}
main().catch(err=>{console.error(err); process.exitCode=1});
