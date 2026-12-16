const h=require("./catch.js");
module.exports=(req,res)=>{req.url="/callback-redirect"+(req.url.includes("?")?req.url.slice(req.url.indexOf("?")):"");return h(req,res);};


