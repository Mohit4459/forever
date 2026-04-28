import userModel from "../models/userModel.js"


//add products to user cart
const addToCart = async (req,res) =>{
    try {
        const {userId,itemId,size} = req.body
        const userData = await userModel.findById(userId)
        const cartData = await userData.cartData;

        if(cartData[itemId]){
            if(cartData[itemId][size]){
                cartData[itemId][size]+=1
            }
            else{
                cartData[itemId][size]=1
            }
        }
        else{
            cartData[itemId] = {}
            cartData[itemId][size] = 1
        }

        await userModel.findByIdAndUpdate(userId,{cartData})
        res.json({success:true , message:"Added To Cart"})

    } catch (error) {
        res.json({success : false,message:error.message})
    }
}

//update user cart
const updateCart = async (req,res) =>{
    try {
        
        const {userId,itemId,size,quanity} = req.body  
        const userData = await userModel.findById(userId)
        const cartData = await userData.cartData;

        cartData[itemId][size] = quanity

        await userModel.findByIdAndUpdate(userId,{cartData})
        res.json({success:true,message:"cart updated"})
    } catch (error) {
        res.json({success : false,message:error.message}) 
    }
}

//get user cartdata
const getUserCart = async (req,res) =>{
    
    try {
        const {userId} = req.body
        const userData = await userModel.findById(userId)
        const cartData = await userData.cartData;

         res.json({success:true,cartData});

    } catch (error) {
        res.json({success : false,message:error.message}) 
    }


}

export {addToCart,updateCart,getUserCart}
