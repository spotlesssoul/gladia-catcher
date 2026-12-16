const h=require("./catch.js");
module.exports=(req,res)=>{req.url="/redirect-audio"+(req.url.includes("?")?req.url.slice(req.url.indexOf("?")):"");return h(req,res);};


