if (process.env.NODE_ENV != "production") {
    require("dotenv").config();
}

const express=require("express");
const app=express();
const mongoose=require("mongoose"); 
const oil=require("./models/oil.js"); 
const user=require("./models/user.js");  
const path=require("path"); 
const methodOverride=require("method-override"); 
const passport=require("passport");
const localStrategy=require("passport-local");
const session = require("express-session"); 
const multer=require("multer");
const { storage} = require("./cloudConfig.js");
const upload = multer({ storage }); 
const flash = require("connect-flash"); 
const MongoStore = require("connect-mongo").default;


app.use(express.json());
const store = MongoStore.create({
    mongoUrl: process.env.MONGO_URI,
    collectionName: "sessions",
});

const sessionOption={ 
     store: store,
    secret:"mysecretcode",
    resave:false,
    saveUninitialized:true, 
    cookie:{
        expires:Date.now()+ 7 * 24 * 60 * 60 * 1000 , 
        maxAge: 7 * 24 * 60 * 60 * 1000 , 
        httpOnly:true 
    }
}; 

app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(flash());


app.use(session(sessionOption)); 

app.use((req, res, next) => {
  res.locals.error = req.flash("error");
  res.locals.success = req.flash("success");
  next();
});


app.use(passport.initialize());
app.use(passport.session());
passport.use(new localStrategy(user.authenticate())); 

passport.serializeUser(user.serializeUser());
passport.deserializeUser(user.deserializeUser());


app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views")); 

async function main(){
    // mongoose.connect('mongodb://127.0.0.1:27017/OmBazar'); //OmBazar is the database name 
    mongoose.connect('mongodb+srv://1234saya123456_db_user:jZkC2im0JXET7VvW@cluster0.86720d4.mongodb.net/?appName=Cluster0');
}

main().then(()=>{
    console.log("connected to the database");
}).catch((err)=>{
    console.log("error");  
});

// index route
app.get("/",async(req,res)=>{
    const alloildata=await oil.find({}); 
    res.render("listings/index.ejs",{alloildata});
}); 

//route for the admin edit and delete listing
app.get("/adminlistings",async(req,res)=>{
    const alloildata=await oil.find({}); 
    res.render("listings/adminlisting.ejs",{alloildata});
}); 


// only display the new route 
app.get("/listings/new",(req,res)=>{
    res.render("listings/new.ejs");
});

// route that insert the data into the database 
app.post("/insertdata",upload.single("listing[image]"),async(req,res)=>{ 
    let url=req.file.path;
    let filename=req.file.filename;
   let listing=req.body.listing;
   const data= new oil(listing); 
   data.image={url,filename};
   await data.save(); 
//    console.log("data saved successfull");
   res.redirect("/adminlistings");
});
// app.post("/insertdata", upload.single("listing[image]"), async (req, res) => {
//   try {
//     // Parse listing if it's sent as a JSON string
//     let listing = req.body.listing;
//     if (typeof listing === "string") {
//       listing = JSON.parse(listing); 
//     }

//     // Create new document
//     const data = new oil(listing);

//     // Add image info
//     data.image = {
//       url: req.file.path,
//       filename: req.file.filename,
//     };

//     await data.save(); // Save to DB
//     res.redirect("/adminlistings");
//   } catch (err) {
//     console.error("Error inserting data:", err);
//     res.status(500).send("Internal Server Error");
//   }
// });



//edit route 
app.get("/listings/:id/edit",async(req,res)=>{
    let id=req.params.id;
    let alldata=await oil.findById(id);
    res.render("listings/edit.ejs",{alldata});
});

//actual route that edit the data 
app.put("/editdata/:id",upload.single("listing[image]"),async(req,res)=>{
    let id=req.params.id; 
     
  let listing= await oil.findByIdAndUpdate(id,{...req.body.listing}); 
  if(typeof req.file != "undefined"){ 
    let url=req.file.path;
    let filename=req.file.filename;
    listing.image={url,filename};
    await listing.save();
  }
  
   res.redirect("/adminlistings");
}); 

//delete route
app.delete("/delete/:id",async(req,res)=>{
    let id=req.params.id; 
    await oil.findByIdAndDelete(id); 
    res.redirect("/adminlistings");
});

app.get("/login",(req,res)=>{
    res.render("listings/login.ejs");
});

app.post("/login",passport.authenticate("local",{failureRedirect:"/login",failureFlash:true}),(req,res)=>{
res.redirect("/adminlistings");
});
// app.get("/oiltesting",async(req,res)=>{
//     const sampledata=new oil({
//         oilname: "Star Sarki",
//         image:"https://images.unsplash.com/photo-1597848212624-a19eb35e2651?fm=jpg&q=60&w=3000&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8c3VuZmxvd2Vyc3xlbnwwfHwwfHx8MA%3D%3D",
//         price:2850
//     });
//     await sampledata.save(); 
//     console.log("data saved successfully");
//     res.send(" again success :) ");
// }) 

// app.get("/databasetesting",async(req,res)=>{
//     const sampledata=new user({
//         username: "ombazar",
//     });
//     user.register(sampledata,"om@1443");
//     console.log("data saved successfully");
//     res.send(" again again success :) ");
// })



    app.listen(444, () => {
        console.log("server started successfully on port 444");
    });


// Export for Vercel
// module.exports = app;