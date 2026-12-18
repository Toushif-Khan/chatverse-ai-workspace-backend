const { client } = require("../config/redis");
const Workspace = require("../models/Workspace");

const createWorkspace = async (req, res) => {
  try {
    const { name, icon } = req.body;

    const owner = req.currentUser.id;

    if (!name) {
      return res.status(400).json({
        message: "name required",
      });
    }

    const newWorkspace = await Workspace.create({
      owner: req.currentUser.id, // user id sent by middleware attached to req object
      name: name,
      icon: icon,
    });

      await client.del(`chatverse:workspaces:${owner}`);// we need to delete the previous list of workspaces in redis 
    // as redis stores the previous list of workspaces after creatin a new one is added so we need to remove the old data(stale data)  
                                              
    const createdWorkspace = {
      message: "Workspace Created Successfully",

      workspace: {
        _id: newWorkspace._id, //workspace id created by mongodb
        name: newWorkspace.name,
        icon: newWorkspace.icon,
      },
    };

    return res.status(201).json(createdWorkspace);
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Internal error",
    });
  }
};

const getWorkspace = async (req, res) => {
  try {
    const owner = req.currentUser.id;

    const cacheKey = `chatverse:workspaces:${owner}`;

    const cachedData = await client.get(cacheKey);

        if(cachedData){
          const parsedData = JSON.parse(cachedData);
          return res.status(200).json({
            message:"Cache HIT",
            workspaces : parsedData
          })
        }

    const workspaces = await Workspace.find({ owner }); //Rule of thumb  //(give all the workspace whose owner is logged in owner)//
    // Listing resources (find): If your query already filters by the logged-in user (or another ownership field), an additional ownership check is usually unnecessary.
    // Workspace.find({ owner: req.currentUser.id })
    // Fetching one resource by ID (findById): You must verify ownership after fetching it, because findById only checks _id, not who owns it.

        await client.set(cacheKey,JSON.stringify(workspaces) , {EX:60});

    
    return res.status(200).json({
      message: "workspaces fetched successfully",
      workspaces,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Internal error",
    });
  }
};

const getOneWorkspace = async (req, res) => {
  try {

      const { id } = req.params; // not req.params.id as we are destructuring not assigning if assigining then const id = req.params.id

        const owner = req.currentUser.id;
        const cacheKey = `chatverse:workspace:${owner}:${id}`;

      const cachedData = await client.get(cacheKey);

      if(cachedData){
        const parsedData = JSON.parse(cachedData);
        return res.status(200).json({
          message:"Cache HIT",
          oneWorkspace : parsedData
        })
      }

    const oneWorkspace = await Workspace.findOne({_id:id , owner}); //findOne({return result where owner:owner & _id:id so it gurantess request
    // requested one will be returnded if not found it'll return null})

    if (!oneWorkspace) {
      return res.status(404).json({
        message: "Not found",
      });
    }



    await client.set(cacheKey, JSON.stringify(oneWorkspace),{EX:60});

    return res.status(200).json({
      message:"Workspace fetched successfully"
      ,oneWorkspace});

  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Internal Error",
    });
  }
};

const updateWorspace = async (req, res) => {
  try {
    
    const { id } = req.params;
    const owner  = req.currentUser.id;

    const { name, icon } = req.body;

    const matchWorkspace = await Workspace.findOne({_id:id , owner});

    if (!matchWorkspace) {
      return res.status(404).json({
        message: "Not found",
      });
    }


    matchWorkspace.name = name;
    matchWorkspace.icon = icon;

    await matchWorkspace.save(); // after changes .save saves document

    const updatedWorkspace = {
      _id: matchWorkspace._id,
      name: matchWorkspace.name,
      icon: matchWorkspace.icon,
    };

      await client.del(`chatverse:workspace:${owner}:${id}`);  // both are stored sperately the whole list of workspaces and single workspace so,
      await client.del(`chatverse:workspaces:${owner}`);        // we need to delete the both


    return res.status(200).json({
      message: "updated",
      updatedWorkspace,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Internal Error",
    });
  }
};

const deleteWorkspace = async (req, res) => {
  try {
    const { id } = req.params;
    const owner = req.currentUser.id;

    const matchWorkspace = await Workspace.findOne({_id:id , owner});

    if (!matchWorkspace) {
      return res.status(404).json({
        message: "not found",
      });
    }


    await matchWorkspace.deleteOne();

    await client.del(`chatverse:workspace:${owner}:${id}`);
    await client.del(`chatverse:workspaces:${owner}`);
     

    return res.status(200).json({
      message: "deleted succesfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Internal error",
    });
  }
};

module.exports = {
  createWorkspace,
  getWorkspace,
  getOneWorkspace,
  updateWorspace,
  deleteWorkspace,
};
