require("dotenv").config();

const port = Number(process.env.PORT);
const connection = process.env.MONGODB_URI;

const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.json());

const workers = [
  {
    id: 1,
    name: "Ramesh",
    profession: "Electrician",
    location: "Guntur",
    available: true,
  },
  {
    id: 2,
    name: "Suresh",
    profession: "Mechanic",
    location: "Tenali",
    available: false,
  },
  {
    id: 3,
    name: "Mahesh",
    profession: "Plumber",
    location: "Guntur",
    available: true,
  },
];

app.get("/", (req, res) => {
  res.json("Worker Management API is running");
});

// app.get("/workers",(req,res)=>{
//    const {profession,location,available} = req.query;

//    let result = workers;

//    if(profession !== undefined){
//       result = result.filter((worker)=>(worker.profession.toLowerCase()===profession.toLowerCase()))
//    }

//    if(location !== undefined){
//       result = result.filter(worker=>worker.location.toLowerCase()===location.toLowerCase())
//    }

//    if(available !== undefined){
//       const isAvailable = available === "true";
//       result = result.filter(worker=>worker.available===isAvailable)
//    }

//    return res.status(200).json(result)
// })

// app.get("/workers/:id",(req,res)=>{
//     const id = Number(req.params.id);

//     const worker = workers.find((worker) => (worker.id === id));
//     if(!worker){
//        return res.status(404).json({
//             message:"Worker not found"
//         })
//     }
//    return res.status(200).json(worker);
// })

// app.post("/workers",(req,res)=>{
//     const {name,profession,location,available}=req.body;
//     const newWorker = {
//         id:Date.now(),
//         name,
//         profession,
//         location,
//         available
//     }
//     workers.push(newWorker);
//     res.status(201).json(newWorker)
// })

// app.patch("/workers/:id",(req,res)=>{
//     const id = Number(req.params.id);

//     const worker = workers.find(worker => worker.id === id);
//     if(!worker){
//         return res.status(404).json({
//             message:"worker doesn't exist"
//         })
//      }

//      const {name,profession,location,available} = req.body;

//      if(name !== undefined){
//       worker.name = name;
//     }

//     if(profession !== undefined){
//       worker.profession = profession;
//     }

//     if(location !== undefined){
//       worker.location = location;
//     }

//     if(available !== undefined){
//       worker.available = available;
//     }

//    return res.status(200).json(worker)
// })

// app.delete("/workers/:id",(req,res)=>{
//    const id = Number(req.params.id);
//    const workerIndex = workers.findIndex(worker=>worker.id===id);

//    if (workerIndex === -1){
//      return res.status(404).json({
//         message:"worker not found"
//      })
//    }

//    workers.splice(workerIndex,1);

//    return res.status(200).json(" worker successfully deleted");
// })

async function applicationStartup() {
  try {
    await mongoose.connect(connection);

    console.log("MongoDB connected successfully");

    app.listen(port, () => {
      console.log(`server is running at port ${port}`);
    });
  } catch (error) {
    console.error("Database connection failed");
    console.error(error.message);
    process.exit(1);
  }
}

applicationStartup();

const workerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  profession: {
    type: String,
    required: true,
    trim: true,
  },
  location: {
    type: String,
    required: true,
    trim: true,
  },
  available: {
    type: Boolean,
    default: false,
  },
});

const Worker = mongoose.model("Worker", workerSchema);

app.post("/workers", async (req, res) => {
  try {
    const { name, profession, location, available } = req.body;
    const newWorker = await Worker.create({
      name,
      profession,
      location,
      available,
    });

    return res.status(201).json(newWorker);
  } catch (error) {
    return res.status(500).json("error occured");
  }
});
// app.post("/workers/bulk",async(req,res)=>{
//    try{
//     const workers = await Worker.insertMany(req.body);
//     return res.status(201).json(workers)
//    }
//    catch(error){
//      console.log(error.message);
//      return res.status(500).json({
//          message: error.message,
//          errorType: error.name
//      });
//    }

// })
app.get("/workers", async (req, res) => {
  function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  try {
    const { profession, location, available } = req.query;
    const filter = {};
    if (profession !== undefined) {
      if (
        typeof profession !== "string" ||
        profession.trim().length === 0 ||
        profession.length > 80
      ) {
        return res.status(400).json("invalid profession");
      }

      filter.profession = {
        $regex: `^${escapeRegex(profession.trim())}$`,
        $options: "i",
      };
    }
    if (location !== undefined) {
      if (
        typeof location !== "string" ||
        location.trim().length === 0 ||
        location.length > 80
      ) {
        return res.status(400).json("invalid location");
      }
      filter.location = {
        $regex: `^${escapeRegex(location.trim())}$`,
        $options: "i",
      };
    }

    if (available !== undefined) {
      if (available !== "true" && available !== "false") {
        return res.status(400).json("invalid");
      }
      //converting strings to boolean
      filter.available = available === "true";
    }
    console.log("Query:", req.query);
    console.log("Filter:", filter);

    // Pagination
    const { page = "1", limit = "10" } = req.query;

    const pattern = /^[1-9][0-9]*$/;
    //input validation
    if (typeof page !== "string" || !pattern.test(page)) {
      return res.status(400).json("invalid page");
    }
    if (typeof limit !== "string" || !pattern.test(limit)) {
      return res.status(400).json("invalid limit");
    }
    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (!Number.isSafeInteger(pageNumber) || pageNumber < 1) {
      return res.status(400).json("invalid page");
    }
    if (
      !Number.isSafeInteger(limitNumber) ||
      limitNumber < 1 ||
      limitNumber > 50
    ) {
      return res.status(400).json("invalid limit");
    }

    const skip = (pageNumber - 1) * limitNumber;

    if (!Number.isSafeInteger(skip) || skip > 10000) {
      return res.status(400).json("invalid pagination offset");
    }

    // sorting direction and field
    const { sortBy = "name", order = "asc" } = req.query;

    //input validation
    const allowedFields = ["name", "profession", "location", "available"];

    if (!allowedFields.includes(sortBy)) {
      return res.status(400).json("invalid field");
    }

    const allowedOrder = ["asc", "desc"];
    if (!allowedOrder.includes(order)) {
      return res.status(400).json("invalid order");
    }

    const direction = order === "asc" ? 1 : -1;

    const sortOptions = {
      [sortBy]: direction,
      _id: 1,
    };

    //async execution
    const [workers, total] = await Promise.all([
      Worker.find(filter)
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNumber)
        .exec(),
      Worker.countDocuments(filter).exec(),
    ]);

    const totalPages = Math.ceil(total / limitNumber);

    const hasNextPage =
      pageNumber < totalPages && pageNumber * limitNumber <= 10000;
    const hasPreviousPage = pageNumber > 1 && pageNumber - 1 <= totalPages;

    console.log("Returned workers", workers.length);
    console.log("Total matching workers:", total);
    console.log("Total pages:", totalPages);
    console.log("hasNextPage:", hasNextPage);
    console.log("hasPreviousPage:", hasPreviousPage);

    return res.status(200).json({
      data: workers,
      pagination: {
        page: pageNumber,
        limit: limitNumber,
        returned: workers.length,
        total,
        totalPages,
        hasNextPage,
        hasPreviousPage,
      },
    });
  } catch (error) {
    console.error("error occured");
    return res.status(500).json("internal server error");
  }
});

app.get("/workers/cursor", async (req, res) => {
  try {
    const { cursor: receivedCursor, limit = "10" } = req.query;
    console.log("Received cursor:", receivedCursor);
    const pattern = /^[1-9][0-9]*$/;
    
    if(typeof limit!=="string" || !pattern.test(limit)){
      return res.status(400).json("invalid limit")
    }
    const limitNumber = Number(limit);

    if(!Number.isSafeInteger(limitNumber)||limitNumber<1||limitNumber>50){
      return res.status(400).json("invalid limit range");
    }
    const filter = {};

    if (receivedCursor !== undefined) {
      if (
        typeof receivedCursor !== "string" ||
        !mongoose.isObjectIdOrHexString(receivedCursor)
      ) {
        return res.status(400).json("invalid cursor");
      }

      filter._id = { $gt: receivedCursor };
    }

    const worker = await Worker.find(filter)
      .sort({
        _id: 1,
      })
      .limit(limitNumber);

    let cursor = null;
    if (worker.length > 0) {
      cursor = worker[worker.length - 1]._id;
    }
    console.log("Cursor", cursor);

    return res.status(200).json({
      data: worker,
      nextCursor: cursor,
    });
  } catch (error) {
    return res.status(500).json("internal failure");
  }
});
app.get("/workers/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const worker = await Worker.findById(id);
    if (!worker) {
      return res.status(404).json("worker not found");
    }

    return res.status(200).json(worker);
  } catch (error) {
    console.error("error occured");
    return res.status(500).json("database failure", error.message);
  }
});

app.patch("/workers/:id", async (req, res) => {
  const id = req.params.id;

  try {
    const { name, location, profession, available } = req.body;
    const updates = {};

    if (name !== undefined) {
      updates.name = name;
    }

    if (profession !== undefined) {
      updates.profession = profession;
    }

    if (location !== undefined) {
      updates.location = location;
    }

    if (available !== undefined) {
      updates.available = available;
    }
    const worker = await Worker.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!worker) {
      return res.status(404).json("worker not found");
    }

    return res.status(200).json(worker);
  } catch (error) {
    console.error("error occured");
    return res.status(500).json("internal database failure");
  }
});

app.delete("/workers/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const worker = await Worker.findByIdAndDelete(id);
    if (!worker) {
      return res.status(404).json("worker not found");
    }
    return res.status(200).json("worker deleted successfully");
  } catch (error) {
    console.error("error occured");
    return res.status(500).json("internal database failure");
  }
});
