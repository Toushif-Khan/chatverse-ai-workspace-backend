const Message = require("../models/Message");
const Workspace = require("../models/Workspace");
const Chat = require("../models/Chat");
const getAIreply = require("../services/aiDemo");
const {client} = require("../config/redis");

const createMsg = async (req, res) => {
  try {
    const { content } = req.body;

    const { workspaceId, chatId } = req.params;
    const owner = req.currentUser.id;

    if (!content) {
      return res.status(400).json({
        message: "required",
      });
    }

    const matchWorkspace = await Workspace.findOne({_id:workspaceId , owner}); //first we check if workspace exist or not //(doesn't it conflict with owner)
    if (!matchWorkspace) {
      return res.status(404).json({
        message: "Not found",
      });
    }

    const matchChat = await Chat.findOne({
      _id: chatId,
      workspace: workspaceId,
    });

    if (!matchChat) {
      return res.status(404).json({
        message: "Chat not found",
      });
    }

    const newMsg = await Message.create({
      chat: chatId,
      content: content,
    });

    const aiReply = await getAIreply(content);

    const userMsg = {
      _id: newMsg._id,
      content: newMsg.content,
      role: newMsg.role,
    };

    const AiReply = await Message.create({
      chat : chatId,
      role: "assistant",
      content: aiReply
    })

    const AiMsg = {
      role: AiReply.role,
      content: AiReply.content
    }

    await client.del(`chatverse:messages:${owner}:${workspaceId}:${chatId}`);
    console.log("deleted");

    return res.status(201).json({
      message: "Message created Sucessfully",
      userMsg,
      AiMsg
    });


  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Internal error",
    });
  }
};

const getMsg = async (req, res) => {
  try {
    const { workspaceId, chatId } = req.params;
    const owner = req.currentUser.id;

    const matchWorkspace = await Workspace.findOne({_id:workspaceId , owner}); //first we check if workspace exist or not
    if (!matchWorkspace) {
      return res.status(404).json({
        message: "not found",
      });
    }


    const matchChat = await Chat.findOne({
      //it give surity that chat exist with required workspaceId
      _id: chatId,
      workspace: workspaceId,
    });

    if (!matchChat) {
      return res.status(404).json({
        message: "Not found",
      });
    }
          
       const cacheKey = `chatverse:messages:${owner}:${workspaceId}:${chatId}`;

       const cachedData = await client.get(cacheKey);

        if (cachedData) {
      const parsedData = JSON.parse(cachedData);
      return res.status(200).json({
        message: "CACHE HIT",
        Msgs: parsedData
            });
          }

    const Msgs = await Message.find({
      //and we return msgs with requested chatId
      chat: chatId,
    });

    if (Msgs.length === 0) { //because findone or by id returns null find returns empty array[]
      return res.status(200).json({
        message: "No messages",
      });
    }       

        await client.set(cacheKey, JSON.stringify(Msgs), { EX: 60 });

    return res.status(200).json({
      message: "Fetched Sucessfully",
      Msgs,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Internal Error",
    });
  }
};

const getOneMsg = async (req, res) => {
  try {
    const { chatId, workspaceId , id} = req.params;
    const owner = req.currentUser.id;

    const matchWorkspace = await Workspace.findOne({_id:workspaceId , owner});
    if (!matchWorkspace) {
      return res.status(404).json({
        message: "not found",
      });
    }


    const matchChat = await Chat.findOne({
      _id: chatId,
      workspace: workspaceId,
    });

    if (!matchChat) {
      return res.status(404).json({
        message: "Not found",
      });
    }

      const cacheKey = `chatverse:message:${owner}:${workspaceId}:${chatId}:${id}`;

      const cachedData = await client.get(cacheKey);

          if (cachedData){
          const parsedData = JSON.parse(cachedData);
           return res.status(200).json({
            message: "CACHE HIT",
              Msg:parsedData
                });
            }

    const Msg = await Message.findOne({
      _id:  id,
      chat: chatId,
    });

    if (!Msg) {
      return res.status(404).json({
        message: "not found",
      });
    }

      await client.set(cacheKey, JSON.stringify(Msg), { EX: 60 });

    return res.status(200).json({
      message: "Fetched Sucessfully",
      Msg,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Internal error",
    });
  }
};

const deleteMsg = async (req, res) => {
  try {
    const { chatId, workspaceId, id } = req.params;
    const owner = req.currentUser.id;

    const matchWorkspace = await Workspace.findOne({_id:workspaceId , owner});
    if (!matchWorkspace) {
      return res.status(404).json({
        message: "not found",
      });
    }

    const matchChat = await Chat.findOne({
      _id: chatId,
      workspace: workspaceId,
    });

    if (!matchChat) {
      return res.status(404).json({
        message: "Not found",
      });
    }

    const Msg = await Message.findOne({
      _id:  id,
      chat: chatId,
    });

    if (!Msg) {
      return res.status(404).json({
        message: "not found",
      });
    }

    await Msg.deleteOne();

    await client.del(`chatverse:messages:${owner}:${workspaceId}:${chatId}`);
    await client.del(`chatverse:message:${owner}:${workspaceId}:${chatId}:${id}`);
    console.log("deleted");

    return res.status(200).json({
      message: "Deleted Sucessfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Internal error",
    });
  }
};

module.exports = { createMsg, getMsg, getOneMsg, deleteMsg };
