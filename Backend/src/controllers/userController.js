const asyncHandler = require("../utils/asyncHandler");

const User = require("../models/userModel");

const {generateToken,verifyToken} = require("../utils/jwtUtils");

const {hashPassword,comparePassword} = require("../utils/passwordUtils");
const RoomMember = require("../models/roomMemberModel");


const registerUser = asyncHandler(async(req,res)=>{
    const {name, email ,password} = req.body;
    if(!email || !name || !password){
        res.status(400);
        throw new Error("All fields Are Mandatory");
    }

    const existingUser = await User.findOne({email});

    if(existingUser){
        res.status(400);
        throw new Error("This email id is already existing");
    }

    const hashedPassword = await hashPassword(password);

    const user = await User.create({
        name,
        email,
        password : hashedPassword
    });

    await RoomMember.updateMany(
    {
        email: user.email,
        userId: null,
        status: "PENDING"
    },
    {
        $set: {
            userId: user._id
        }
    }
);

    const token = generateToken(user._id.toString());

    res.status(201);
    res.json({
        success : true,
        message : "User Registered Successfully",
        data : {
            user :{
                id : user._id,
                name : user.name,
                email : user.email
            },
            token
        }
    });

});


const loginUser = asyncHandler(async (req, res) => {

    const { email, password } = req.body;

    if (!email || !password) {
        res.status(400);
        throw new Error("Email and password are required");
    }

    const user = await User.findOne({ email });

    if (!user) {
        res.status(401);
        throw new Error("Invalid email or password");
    }

    const isPasswordCorrect = await comparePassword(
        password,
        user.password
    );

    if (!isPasswordCorrect) {
        res.status(401);
        throw new Error("Invalid email or password");
    }

    const token = generateToken(user._id.toString());

    res.status(200).json({
        success: true,
        message: "Login successful",
        data: {
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            },
            token
        }
    });
});


const getCurrentUser = asyncHandler(async (req, res) => {

    const user = await User.findById(req.user.userId)
        .select("-password");

    if (!user) {
        res.status(404);
        throw new Error("User not found");
    }

    res.status(200).json({
        success: true,
        data: {
            user
        }
    });
});

module.exports = {loginUser, registerUser,getCurrentUser};