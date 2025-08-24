import express from "express";
import bodyParser from "body-parser";
import { dirname } from "path";
import { fileURLToPath } from "url";
import pg from "pg";
const __dirname = dirname(fileURLToPath(import.meta.url));
const app=express();
const port=3000;
const db= new pg.Client({
    user:"postgres",
    host:"localhost",
    database:"sastra",
    password:"vardhan621",
    port: 5432,
});
db.connect();
let category="";
let item="";
let cost;
app.use(bodyParser.urlencoded({extends:true}));
app.get("/",(req,res)=>{
    res.sendFile(__dirname+"/public/index.html");
});
app.post("/create",(req,res)=>{
    res.sendFile(__dirname+"/public/create.html");
    
});
app.post("/data",async(req,res)=>{
    category= req.body.category;
    item= req.body.Item;
    cost=parseInt(req.body.cost);
    console.log(category);
    console.log(item);
    console.log(cost);
    
    try {
      await db.query("INSERT INTO category (name) VALUES ($1)",[category]);
      const result= await db.query("SELECT id FROM category WHERE (name) LIKE ($1)",[category]);
      const response=result.rows[0].id;
      console.log(response);
      await db.query(
        "INSERT INTO items (item,cost,category_id) VALUES ($1,$2,$3)",
        [item,cost,response]
      );
      res.redirect("/");
    } catch (err) {
      console.log(err);
      res.redirect("/");
    }
    
    
});

app.post("/viewdata",async(req,res)=>{
    const results= await db.query("SELECT name FROM category ");
    const resp=results.rows;
    res.render("data.ejs",{
      data:resp}
    );
    return;
});
app.post("/getdata",async(req,res)=>{
    const results= await db.query("SELECT name FROM category ");
    const resp=results.rows;
    const cat=req.body.cat;
    console.log(cat);
    const result= await db.query("SELECT id FROM category WHERE (name) LIKE ($1)",[cat]);
    const respon=result.rows[0].id;
    console.log(respon);
    const resul= await db.query("SELECT item,cost FROM items JOIN category ON category.id=category_id WHERE category_id=$1 ",[respon]);
    const response=resul.rows;
    console.log(response);
    res.render("data.ejs",{data:resp,data2:response}
    );
})
app.post("/update",async(req,res)=>{
    const results= await db.query("SELECT name FROM category ");
    const resp=results.rows;
    
    res.render("updatedata.ejs",{
      data:resp}
    );
    return;
});
app.post("/updatedata1",async(req,res)=>{
    const idf=req.body.cat;
    const result= await db.query("SELECT id FROM category WHERE (name) LIKE ($1)",[idf]);
    const respon=result.rows[0].id;
    const resul= await db.query("SELECT item FROM items JOIN category ON category.id=category_id WHERE category_id=$1 ",[respon]);
    const response=resul.rows;
    console.log(response);
    res.render("updatedata1.ejs",{
      data1:response,data2:respon}
    );
    return;
});
app.post("/updatedata",async(req,res)=>{
    
    const items=req.body.item;
   
    console.log(items);
    const result= await db.query("SELECT category_id FROM items JOIN category ON category.id=category_id WHERE item=$1 ",[items]);
    const respon=result.rows[0];
    console.log(respon.category_id);
    const results= await db.query("SELECT name FROM category WHERE id=$1",[respon.category_id]);
    const cat=results.rows[0];
    console.log(cat);
    const resul= await db.query("SELECT sno,item,cost FROM items JOIN category ON category.id=category_id WHERE item=$1 ",[items]);
    const response=resul.rows[0];
    console.log(response);
    console.log(response.item);
    console.log(response.cost);
    console.log(response.sno);
    res.render("update.ejs",{data1:cat.name,data2:response});
});

app.post("/updatefinal",async(req,res)=>{
    const uid=parseInt(req.body.upid);
    const it=req.body.Item;
    console.log(it);
    console.log(uid);
    await db.query("UPDATE items SET item=$1,cost=$2 WHERE sno=$3",[req.body.Item,req.body.cost,uid]);
    res.redirect("/");

})
app.post("/addData",async(req,res)=>{
    const items=parseInt(req.body.cate);
    console.log(items);
    const results= await db.query("SELECT name FROM category WHERE id=$1",[items]);
    const cat=results.rows[0];
    console.log(cat);
    res.render("addData.ejs",{data1:cat.name,data2:items})
    
});
app.post("/addData2",async(req,res)=>{
    const items=parseInt(req.body.cate);
    console.log(items);
    const item= req.body.Item;
    const cost=parseInt(req.body.cost);
    try {
      await db.query("SELECT item FROM items WHERE item=$1"[item]);
      res.redirect("/");
    } catch (err) {
      try {
        await db.query("INSERT INTO items (item,cost,category_id) VALUES ($1,$2,$3)",[item,cost,items]);
        res.redirect("/");
      }catch (err) {
         console.log(err);
         res.redirect("/");
      }
    }
});
app.post("/delete",async(req,res)=>{
    
    const items=req.body.items;
    console.log(items);
    const catid=parseInt(req.body.cate);
    console.log(catid);
    const results= await db.query("SELECT name FROM category WHERE id=$1",[catid]);
    const cat=results.rows[0];
    console.log(cat);
    const resul= await db.query("SELECT sno,item,cost FROM items JOIN category ON category.id=category_id WHERE item=$1 ",[items]);
    const response=resul.rows[0];
    console.log(response);
    console.log(response.item);
    console.log(response.cost);
    console.log(response.sno);
    res.render("deleteData.ejs",{data1:cat.name,data2:response});
});
app.post("/deleteData",async(req,res)=>{
    const items=parseInt(req.body.upid);
    console.log(items);
    await db.query("DELETE FROM items WHERE sno=$1",[items]);
    res.redirect("/");
    
});
app.post("/deleteCat",async(req,res)=>{
   const categ=req.body.cat;
   console.log(categ);
   const catid=await db.query("SELECT id FROM category WHERE name=$1",[categ]);
   const result=catid.rows[0];
   console.log(result.id);
   await db.query("DELETE FROM items WHERE category_id=$1",[result.id]);
   await db.query("DELETE FROM category WHERE id=$1",[result.id]);
   res.redirect("/");

})
app.listen(port,()=>{
   console.log(`Server is running on the port ${port}`);
});