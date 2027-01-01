```
app.get("/test", (req, res) => {
    console.log("Before response");

    res.send("Hello");

    console.log("After response");
});
```

### Assignment

```
1. Support filtering by profession and location.
2.Both query parameters must be optional.
3.When both are provided, both conditions must be satisfied.
4.When neither is provided, return all workers.
5.Return an empty array when no workers match.
 Return status 200
```

- carefully at return after and also
  here

```
- dont use original array for two times filtering
- execution flow of return

```

```
toLowerCase() is a string method. We cannot use it on Booleans.
```

### Code for crud API

```
const express = require('express');
const app = express();
app.use(express.json());

const workers = [
    {
        id: 1,
        name: "Ramesh",
        profession: "Electrician",
        location: "Guntur",
        available: true
    },
    {
        id: 2,
        name: "Suresh",
        profession: "Mechanic",
        location: "Tenali",
        available: false
    },
    {
        id: 3,
        name: "Mahesh",
        profession: "Plumber",
        location: "Guntur",
        available: true
    }
];


app.get("/",(req,res)=>{
    res.json("Worker Management API is running")
})


app.get("/workers",(req,res)=>{
   const {profession,location,available} = req.query;

   let result = workers;

   if(profession !== undefined){
      result = result.filter((worker)=>(worker.profession.toLowerCase()===profession.toLowerCase()))
   }

   if(location !== undefined){
      result = result.filter(worker=>worker.location.toLowerCase()===location.toLowerCase())
   }

   if(available !== undefined){
      const isAvailable = available === "true";
      result = result.filter(worker=>worker.available===isAvailable)
   }


   return res.status(200).json(result)
})

app.get("/workers/:id",(req,res)=>{
    const id = Number(req.params.id);

    const worker = workers.find((worker) => (worker.id === id));
    if(!worker){
       return res.status(404).json({
            message:"Worker not found"
        })
    }
   return res.status(200).json(worker);
})


app.post("/workers",(req,res)=>{
    const {name,profession,location,available}=req.body;
    const newWorker = {
        id:Date.now(),
        name,
        profession,
        location,
        available
    }
    workers.push(newWorker);
    res.status(201).json(newWorker)
})



app.patch("/workers/:id",(req,res)=>{
    const id = Number(req.params.id);

    const worker = workers.find(worker => worker.id === id);
    if(!worker){
        return res.status(404).json({
            message:"worker doesn't exist"
        })
     }

     const {name,profession,location,available} = req.body;

     if(name !== undefined){
      worker.name = name;
    }

    if(profession !== undefined){
      worker.profession = profession;
    }

    if(location !== undefined){
      worker.location = location;
    }

    if(available !== undefined){
      worker.available = available;
    }

   return res.status(200).json(worker)
})

app.delete("/workers/:id",(req,res)=>{
   const id = Number(req.params.id);
   const workerIndex = workers.findIndex(worker=>worker.id===id);

   if (workerIndex === -1){
     return res.status(404).json({
        message:"worker not found"
     })
   }

   workers.splice(workerIndex,1);

   return res.status(200).json(" worker successfully deleted");
})


app.listen(8000,()=>{
    console.log("server is running");
})
```

### MongodB

```
- Install dotenv.
- Load environment variables at the beginning of app.js.
- Read the PORT value from process.env.
- Replace the hardcoded port in app.listen().
- Print the port number in the terminal.
- Restart the server and verify that your existing APIs still work.
```

### Mongoose Schema

A Mongoose Schema defines the structure, data types and rules of documents that our application manages through Mongoose.

```
{
    name: "Ramesh",
    profession: "Electrician",
    location: "Guntur",
    available: true
}
```

- We expect each worker to follow a particular structure.

```
Field	Expected data type
name	String
profession	String
location	String
available	Boolean

```

A schema allows us to define these expectations.

const workerSchema = mongoose.create({
name:{},location:{}
})

### CREATE

```
const Worker = mongoose.model("Worker",workerSchema)
```

### READ

#### Mongoose find() method

Mongoose provides a method called find() to retrieve documents that match a query.

```
Syntax:
const documents = await ModelName.find();
```

When we call find() without any filter, it retrieves all documents from the model's collection.

### Note:

```
const obj = {

}
obj.student = "srinu";
console.log(obj)
```

### Internal execution

Your code now correctly handles both scenarios.

```
Without query parameter

/workers

profession = undefined

filter = {}

Worker.find({})

All workers
```

```
With query parameter

/workers?profession=Plumber

profession = "Plumber"

filter = { profession: "Plumber" }

Worker.find(filter)

Only plumbers

```

- Here direct filter we dont have right thats we keep separate empty object

### get before using regex filter

```
app.get("/workers",async (req,res)=>{

 try{
         const {profession,location}= req.query;
         const filter = {}
         if(profession!==undefined ){
            filter.profession=profession;
         }
          if(location!==undefined){
            filter.location=location;
         }
        const workers = await Worker.find(filter)
        return res.status(200).json(workers)
    }
    catch(error){
        console.error("error occured")
        return res.status(500).json("internal server error");
    }
})
```

### version-1

```
async function applicationStartup(){
    try{
       await mongoose.connect(connection);

       console.log("MongoDB connected successfully")

       app.listen(port,()=>{
       console.log(`server is running at port ${port}`);
       })
    }
    catch(error){
      console.error("Database connection failed")
      console.error(error.message);
      process.exit(1);
    }
}

applicationStartup()


const workerSchema =  new mongoose.Schema({
   name: {
    type:String,
    required:true,
    trim:true
   },
   profession:{
    type:String,
    required:true,
    trim:true
   },
   location:{
    type:String,
    required:true,
    trim:true
   },
   available:{
    type:Boolean,
    default:false
   },
})

const Worker = mongoose.model("Worker",workerSchema)

app.post("/workers",async(req,res)=>{


  try{
     const {name,profession,location,available} = req.body;
     const newWorker = await Worker.create({
        name,
        profession,
        location,
        available
     })

   return res.status(201).json(newWorker);
  }
  catch(error){
     return res.status(500).json("error occured")
  }


})

app.get("/workers",async (req,res)=>{
    function escapeRegex(value){
        return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
     }

     try{
         const {profession,location}= req.query;
         const filter = {}
         if(profession!==undefined ){
            if(typeof (profession)!== "string" || profession.trim().length=== 0 || profession.length >80){
                return res.status(400).json("invalid profession");
            }

            filter.profession={
                $regex:`^${escapeRegex(profession.trim())}$`,
                $options:"i"
            }
        }
        if(location!==undefined){
            if(typeof (location)!== "string" || location.trim().length === 0 || location.length >80){
                return res.status(400).json("invalid location");
            }
            filter.location={
               $regex:`^${escapeRegex(location.trim())}$`,
               $options:"i"
           }
        }
        const workers = await Worker.find(filter)
        return res.status(200).json(workers)
    }
    catch(error){
        console.error("error occured")
        return res.status(500).json("internal server error");
    }
})

app.get("/workers/:id",async(req,res)=>{

    try{
      const id = req.params.id;
      const worker = await Worker.findById(id);
       if(!worker){
         return res.status(404).json("worker not found")
       }

      return res.status(200).json(worker)

    }
    catch(error){
      console.error("error occured")
      return res.status(500).json("database failure")
    }

})

app.patch("/workers/:id",async(req,res)=>{
 const id = req.params.id;

 try{

 const {name,location,profession,available}=req.body;
 const updates = {};

 if(name!== undefined){
   updates.name = name;
 }

 if(profession!== undefined){
    updates.profession = profession;
 }

 if(location!== undefined){
    updates.location = location;
 }

 if(available!== undefined){
    updates.available = available;
 }
 const worker = await Worker.findByIdAndUpdate(
    id,
    updates,
    {
     new:true,
     runValidators:true
    }
 );

 if(!worker){
    return res.status(404).json("worker not found")
 }

 return res.status(200).json(worker);
}
catch(error){
    console.error("error occured");
    return res.status(500).json("internal database failure");
}
})

app.delete("/workers/:id",async(req,res)=>{
    const id = req.params.id;
    try{
        const worker = await Worker.findByIdAndDelete(id);
        if(!worker){
            return res.status(404).json("worker not found")
        }
        return res.status(200).json("worker deleted successfully");
    }
    catch(error){
        console.error("error occured")
        return res.status(500).json("internal database failure");
    }
})
```

### Pagination

- Dynamic Pagination

```
  const{page="1",limit="1"}=req.query;
  const pageNumber = Number(page);
const limitNumber= Number(limit);
        const skip = ((pageNumber-1)*limitNumber);
        const workers = await  Worker.find(filter).skip(skip).limit(limitNumber)
        return res.status(200).json(workers)
```

- Page Input validation
```
GET /workers?page=0&limit=10
```
```
GET /workers?page=1&limit=0
```
```
GET /workers?page=hello&limit=100000
```
#### Numeric Validation
Number.isSafeInteger()
```
if (!Number.isSafeInteger(pageNumber) || pageNumber < 1) {
    return res.status(400).json("Invalid page");
}
```
#### Strict query validation
#### String and Format Validation
const pattern ='^[1-9][0-9]*$'
```
app.get("/workers",async (req,res)=>{
    function escapeRegex(value){
        return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
     }
   
     try{
         const {profession,location,available}= req.query;
         const filter = {}
         if(profession!==undefined ){
            if(typeof (profession)!== "string" || profession.trim().length=== 0 || profession.length > 80){
                return res.status(400).json("invalid profession");
            }
            
            filter.profession={
                $regex:`^${escapeRegex(profession.trim())}$`,
                $options:"i"
            }
        }
        if(location!==undefined){
            if(typeof (location)!== "string" || location.trim().length === 0 || location.length >80){
                return res.status(400).json("invalid location");
            }
            filter.location={
               $regex:`^${escapeRegex(location.trim())}$`,
               $options:"i"
           }
        }
       
        if(available !== undefined){
            if(available!=="true" && available!=="false"){
                return res.status(400).json("invalid")
            }
            //converting strings to boolean
            filter.available = available === "true";
        }
        // console.log("Query:", req.query);
        // console.log("Filter:", filter);

        const{page="1",limit="10"}=req.query;
        const pattern ='^[1-9][0-9]*$'
        if(typeof (page)!== String || pattern.test(page)){
            return res.status(400).json("invalid page")
        }
         if(typeof (limit)!== String || pattern.test(limit)){
            return res.status(400).json("invalid limit")
        }
        const pageNumber = Number(page);
        const limitNumber= Number(limit);

        if(!Number.isSafeInteger(pageNumber)||pageNumber<1){
            return res.status(400).json("invalid page");
        }
        if(!Number.isSafeInteger(limitNumber)||limitNumber<1||limitNumber>50){
            return res.status(400).json("invalid limit");
        }

        const skip = ((pageNumber-1)*limitNumber);
        const workers = await Worker.find(filter).skip(skip).limit(limitNumber)
        return res.status(200).json(workers)
    }
    catch(error){
        console.error("error occured")
        return res.status(500).json("internal server error");
    }
})

```

#### Maximum skip validation
```
if(Number.isSafeInteger(skip)||skip>10000){
    console.log("invalid page offset)
}
```
### Important logics
* skip - fetch the current page directly
* hasPreviousPage
* hasNextPage(<=10000>) - used to check whether there is next page by pageNumber * limitNumber<=10000

* metastructured json data inside
```
 res.status(200).json({
            data:workers,
            pagination:{
                page:pageNumber,
                limit:limitNumber,
                total,
                totalPages,
                hasNextPage,
                hasPreviousPage
            }
        })
```
### Sorting
* Basic sorting using sort({filedName:1 or -1})
 1-ascending
 -1-descending

#### Dynamic sorting

##### Dynamic sorting direction

- Extract order with "asc" as the default.
- Convert it using the ternary operator.
- Apply the direction to the worker's name field.
- Preserve all existing functionality.

````
const { order = 'asc' } = req.query;

const direction = order === 'asc' ? 1 : -1;

const workers = await Worker.find(filter)
    .sort({ name: direction })
    .skip(skip)
    .limit(limitNumber);
````

#### Dynamic sorting field

- using sortOptions as separate object 

```
const { sortBy = "name", order = "asc" } = req.query;

const direction = order === "asc" ? 1 : -1;

const sortOptions = {
    [sortBy]: direction
};

const workers = await Worker.find(filter)
    .sort(sortOptions)
    .skip(skip)
    .limit(limitNumber);

```
#### Sorting input validation
![alt text](sortinputvalidation.png)

```
Sorting field validation
Sorting direction validation
```
### Sorting field validation
- Create an array containing the four permitted sorting fields.
- Validate sortBy using .includes().
- Return HTTP 400 if the field is invalid.
- Preserve your existing sorting, filtering and pagination logic.

### Sorting direction validation
- Create an allowlist containing the two permitted directions.
- Validate order using .includes().
- Return HTTP 400 with "invalid order" for unsupported values.
- Perform both validations before calculating direction.
- Preserve all existing functionality.

#### Code
```
const { sortBy = "name", order = "asc" } = req.query;
    
    const allowedFields = ["name", "profession", "location","available"];

    if (!allowedFields.includes(sortBy)) {
      return res.status(400).json("invalid field");
    }
   
    const allowedOrder=["asc","desc"];
     if (!allowedOrder.includes(order)) {
      return res.status(400).json("invalid order");
    }

    const direction = order === "asc" ? 1 : -1;

    const sortOptions = {
      [sortBy]: direction,
    };
    

    const workers = await Worker.find(filter)
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNumber);
```
### Note:
```
const sortOptions = {
      [sortBy]: direction,
      _id:-1
    };
```
- [sortBy] provides value like name,marks like ```marks:direction``` based on the direction the fields sorted 

### Tests in Postman
![alt text](test1sortdirectionvalidation.png)
![alt text](Test2sortdirectvalidation.png)

#### Stable sorting
```
const sortOptions = {
      [sortBy]: direction,
      _id:-1
    };
```

### Async execution

- Query object: Contains database instructions.
- Promise object: Represents the eventual outcome.
- await: Gives us the fulfilled value, such as an array or number.

![alt text](visualexe.png)

![alt text](Promiseall.png)

```
const [workers,total] = await Promise.all([Worker.find(filter)
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNumber)
.exec(),
     Worker.countDocuments(filter)]);
```
![alt text](async.png)

### Cursor pagination
- Retrieving last id
```
app.get("/workers/cursor",async(req,res)=>{
  try{
    const worker = await Worker.find().sort(
    {
      _id:1
    }
  ).limit(3)
  let cursor = null
  if(worker.length>0){
    cursor=worker[worker.length-1]._id;
  }
  console.log("Cursor",cursor);

  const{cursor:receivedCursor}=req.query;
  console.log("Received cursor:",receivedCursor);
  
  return res.status(200).json({
    data:worker,
    nextCursor:cursor
  });
  }
  catch(error){
    return res.status(500).json("internal failure")
  }
  
})
```
### From query retreiving in url
```
 const{cursor:receivedCursor}=req.query;
  console.log("Received cursor:",receivedCursor);
  ```
  - Retrieving from the query in the url so it returns undefined in the initial stage.

### Dynamic cursor filtering using $gt
```
const filter = {};

if (receivedCursor !== undefined) {
    filter._id = { $gt: receivedCursor };
}

const worker = await worker.find(filter)
    .sort({ _id: 1 })
    .limit(3);
```

### Dynamic limit
- Receive limit alongside receivedCursor from req.query.
- Set the default limit to "10".
- Convert the limit into a number.
- Replace the hardcoded .limit(3) with the dynamic limit.
- Preserve existing cursor filtering, sorting, validation and response structure.

### Dynamic limit validation

```
const { cursor: receivedCursor, limit = "10" } = req.query;

const pattern = /^[1-9][0-9]*$/;

if (typeof limit !== "string" || !pattern.test(limit)) {
    return res.status(400).json("invalid limit");
}

const limitNumber = Number(limit);

if (
    !Number.isSafeInteger(limitNumber) ||
    limitNumber < 1 ||
    limitNumber > 50
) {
    return res.status(400).json("invalid limit");
}
```
### Lookahead technique