const jwt = require("jsonwebtoken");
module.exports = (req,res,next) => {
    const authHeader = req.headers.authorization;

    if(!authHeader || !authHeader.startsWith("Bearer ")){
        return res.status(401).json({message:"No token provided"});
    }

    const token = authHeader.split(" ")[1];

    try{
        const decoded = jwt.verify(token,process.env.JWT_SECRET);
        req.customer = decoded;
        next();
    }catch(err){
        res.send(401).json({message:"Invalid token"});
    }
};