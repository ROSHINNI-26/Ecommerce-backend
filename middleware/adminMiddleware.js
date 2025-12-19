module.exports = (req,res,next)=> {
    if(req.customer.role !== "admin"){
        return res.status(403).json({message:"Admin access denied"})
    }
    next();
};