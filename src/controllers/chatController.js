const { client } = require("../config/redis");
const Chat = require("../models/Chat");
const Workspace = require("../models/Workspace");

const createChat = async (req, res) => {
  try {
    const { title } = req.body;
    const { workspaceId } = req.params; // on clicking sends which workspace id acc. to the workspace clicked
    const owner = req.currentUser.id;

    if (!title) {
      return res.status(400).json({
        message: "title required",
      });
    }

    const matchWorkspace = await Workspace.findOne({_id:workspaceId , owner}); // workspace id is unique inside it chats live W1-c1,c2,c3  W2- c1,c2,c3

    if (!matchWorkspace) {
      //we verify cause our route is /api/workspaces:workspaceID/chats/:id
      return res.status(404).json({
        //i want to update chat :id inside workspaec :workspaceId  if someone sends put /w1/c2 request all c2 will be changed that doest belong to w1
        message: "not found",
      });
    }


    const newChat = await Chat.create({
      workspace: workspaceId,
      title,
    });

      await client.del(`chatverse:chats:${owner}:${workspaceId}`);

    const createdChat = {
      message: "Chat created",
      chat: {
        _id: newChat._id,
        title: newChat.title,
      },
    };

    return res.status(201).json({
      message: "Created Successfully",
      createdChat,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Internal error",
    });
  }
};


const getChat = async (req, res) => {
  try {
    const { workspaceId } = req.params;

    const owner = req.currentUser.id;

   const matchWorkspace = await Workspace.findOne({_id:workspaceId , owner});

    if (!matchWorkspace) {
      return res.status(404).json({
        message: "not found",
      });
    }


      const cacheKey = `chatverse:chats:${owner}:${workspaceId}`;

      const cachedData = await client.get(cacheKey);

        if(cachedData){
          const parsedData = JSON.parse(cachedData);
          return res.status(200).json({
            message: "CACHE HIT",
              chats : parsedData
          })
        }

    const chats = await Chat.find({ workspace: workspaceId }); // we didnt use chhat to workspace security check because
    //query already gurantee every chat belong to requested woorkspace {worspace : workspaceId}

          await client.set(cacheKey,JSON.stringify(chats) , {EX:60});
       

    return res.status(200).json({
      message: "Fetched Successfully(Cache MISS)",
      chats,
    });


  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Internal error",
    });
  }
};


const getOneChat = async (req, res) => {
  try {
    const { id } = req.params;
    const { workspaceId } = req.params;
    const owner = req.currentUser.id;

    const matchWorkspace = await Workspace.findOne({_id:workspaceId , owner});


    if (!matchWorkspace) {
      return res.status(404).json({
        message: "Not found",
      });
    }


        const cacheKey = `chatverse:chat:${owner}:${workspaceId}:${id}`;

        const cachedData = await client.get(cacheKey);

        if(cachedData){
          const parsedData = JSON.parse(cachedData);
          return res.status(200).json({
            message: "CACHE HIT",
              chat : parsedData
          })
        }


    const chat = await Chat.findOne({_id:id , workspace:workspaceId});

     if (!chat) {
      return res.status(404).json({
        message: "Not found",
      });
    }


      await client.set(cacheKey,JSON.stringify(chat) , {EX:60});



    return res.status(200).json({
      message: "Fetched Successfully(CACHE MISS)",
      chat,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Internal error",
    });
  }
};



const updateChat = async (req, res) => {
  try {
    const { id } = req.params;
    const { workspaceId } = req.params;
    const { title } = req.body;
    const owner = req.currentUser.id;

    if (!title) {
      return res.status(400).json({
        message: "Title required",
      });
    }

      const matchWorkspace = await Workspace.findOne({_id:workspaceId , owner});


    if (!matchWorkspace) {
      return res.status(404).json({
        message: "Not Found",
      });
    }


    const chat = await Chat.findOne({
      // this is short version before this we did something chat.Workspaace != workspace
      _id: id, //to check if chat belong to the workspace or not
      workspace: workspaceId, // now findone will look for chat with the requested chat id and workspace id
    });

    if (!chat) {
      return res.status(404).json({
        message: "Not found",
      });
    }

    chat.title = title;

    await chat.save();

    await client.del(`chatverse:chat:${owner}:${workspaceId}:${id}`);
    await client.del(`chatverse:chats:${owner}:${workspaceId}`);

    const updatedChat = {
      _id: chat._id,
      title: chat.title,
    };

    return res.status(200).json({
      message: "updated sucessfully",
      updatedChat,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Internal error",
    });
  }
};


const deleteChat = async (req, res) => {
  try {
    const { id } = req.params;
    const { workspaceId } = req.params;
    const owner = req.currentUser.id;


    const matchWorkspace = await Workspace.findOne({_id:workspaceId , owner});

    if (!matchWorkspace) {
      return res.status(404).json({
        message: "not found",
      });
    }


    const chat = await Chat.findOne({
      _id: id,
      workspace: workspaceId,
    });

    if (!chat) {
      return res.status(404).json({
        message: "not found",
      });
    }

    await chat.deleteOne();

    await client.del(`chatverse:chat:${owner}:${workspaceId}:${id}`);
    await client.del(`chatverse:chats:${owner}:${workspaceId}`);


    return res.status(200).json({
      message: "deleted sucessfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Internal error",
    });
  }
};

module.exports = { createChat, getChat, getOneChat, updateChat, deleteChat };
