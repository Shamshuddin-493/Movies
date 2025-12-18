const express = require('express')
const path = require('path')
const {open} = require('sqlite')
const sqlite3 = require('sqlite3')
const app = express()
app.use(express.json())

const dbPath = path.join(__dirname, 'moviesData.db')

let db = null

const initializeDBAndServer = async () => {
  try {
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    })
    app.listen(3000, (req, res) => {
      console.log('Server Running at http://localhost:3000/')
    })
  } catch (e) {
    console.log(`DB Error: ${e.message}`)
    process.exit(1)
  }
}

initializeDBAndServer()
const convertMovDbObjecttoResponseObject = dbObj => {
  return {
    movieId: dbObj.movie_id,
    directorId: dbObj.director_id,
    movieName: dbObj.movie_name,
    leadActor: dbObj.lead_actor,
  }
}
const convertDirObjecttoResponseObject = dbObj => {
  return {
    directorId: dbObj.director_id,
    directorName: dbObj.director_name,
  }
}
//api1
app.get('/movies/', async (req, res) => {
  const getMovieQuery = `
  select movie_name
  from movie`
  const moviesArray = await db.all(getMovieQuery)
  res.send(moviesArray.map(eachMov => ({movieName: eachMov.movie_name})))
})

//api2
app.post('/movies/', async (req, res) => {
  const movDetails = req.body
  const {directorId, movieName, leadActor} = movDetails
  const addMovieQuery = `
  insert into
  movie(director_id,
 movie_name,
lead_actor)values(${directorId},'${movieName}','${leadActor}')`
  await db.run(addMovieQuery)
  res.send('Movie Successfully Added')
})

//api3
app.get('/movies/:movieId/', async (req, res) => {
  const {movieId} = req.params
  const getMovieQuery = `
  select *
  from movie
  where movie_id=${movieId}`
  const movie = await db.get(getMovieQuery)
  res.send(convertMovDbObjecttoResponseObject(movie))
})

// api4
app.put('/movies/:movieId/', async (req, res) => {
  const {movieId} = req.params
  const movDetails = req.body
  const {directorId, movieName, leadActor} = movDetails
  const updateMovQuery = `
  update movie
  set director_id=${directorId} ,
 movie_name='${movieName}',
 lead_actor='${leadActor}'
  where movie_id=${movieId}
`
  await db.run(updateMovQuery)
  res.send('Movie Details Updated')
})

// api5 DEL
app.delete('/movies/:movieId/', async (request, response) => {
  const {movieId} = request.params
  const deleteMovQuery = `
    DELETE FROM
      movie
    WHERE
      movie_id = ${movieId};`
  await db.run(deleteMovQuery)
  response.send('Movie Removed')
})

// /api6  GET
app.get('/directors/', async (request, response) => {
  const getDirQuery = `
    SELECT *
    FROM
    director;`
  const dir = await db.all(getDirQuery)
  response.send(dir.map(eachDir => convertDirObjecttoResponseObject(eachDir)))
})

// /api7  GET
app.get('/directors/:directorId/movies/', async (request, response) => {
  const {directorId} = request.params
  const getDirQuery = `
    SELECT
    movie_name
    FROM
    movie
    where
     director_id=${directorId};`
  const moviesArray = await db.all(getDirQuery)
  response.send(
    moviesArray.map(eachMovie => ({movieName: eachMovie.movie_name})),
  )
})
module.exports = app

// const express = require('express')
// const path = require('path')
// const {open} = require('sqlite')
// const sqlite3 = require('sqlite3')
// const app = express()
// app.use(express.json())
// const dbPath = path.join(__dirname, 'moviesData.db')

// let db = null

// const initializeDBAndServer = async () => {
//   try {
//     db = await open({
//       filename: dbPath,
//       driver: sqlite3.Database,
//     })
//     app.listen(3000, () => {
//       console.log('Server Running at http://localhost:3000/')
//     })
//   } catch (e) {
//     console.log(`DB Error: ${e.message}`)
//     process.exit(1)
//   }
// }

// initializeDBAndServer()
// const convertMovDbObjecttoResponseObject = dbObj => {
//   return {
//     movieId: dbObj.movie_id,
//     directorId: dbObj.director_id,
//     movieName: dbObj.movie_name,
//     leadActor: dbObj.lead_actor,
//   }
// }
// const convertDirObjecttoResponseObject = dbObj => {
//   return {
//     directorId: dbObj.director_id,
//     directorName: dbObj.director_name,
//   }
// }
// // Api 1 GET
// app.get('/movies/', async (request, response) => {
//   const getMovieQuery = `
//     SELECT movie_name
//     FROM
//     movie`
//   const moviesArray = await db.all(getMovieQuery)
//   response.send(
//     moviesArray.map(eachMovie => ({movieName: eachMovie.movie_name})),
//   )
// })

// // api2   POST
// app.post('/movies/', async (request, response) => {
//   const movieDetails = request.body
//   const {directorId, movieName, leadActor} = movieDetails
//   const addMovieQuery = `
// INSERT INTO
//  movie(
//   director_id,
//   movie_name,
//   lead_actor)VALUES
//   (
//     ${directorId},
//     '${movieName}',
//     '${leadActor}'
//   );`
//   await db.run(addMovieQuery)
//   response.send('Movie Successfully Added')
// })

// // /api3  GET
// app.get('/movies/:movieId/', async (request, response) => {
//   const {movieId} = request.params
//   const getMovieQuery = `
//     SELECT *
//     FROM
//     movie
//     where
//      movie_id=${movieId};`
//   const movie = await db.get(getMovieQuery)
//   response.send(convertMovDbObjecttoResponseObject(movie))
// })

// // api4 PUT
// app.put('/movies/:movieId/', async (request, response) => {
//   const {movieId} = request.params
//   const movDetails = request.body
//   const {directorId, movieName, leadActor} = movDetails
//   const updateMovQuery = `
//     UPDATE
//       movie
//     SET
//     director_id=${directorId},
//     movie_name='${movieName}',
//     lead_actor='${leadActor}'
//   where movie_id=${movieId};`

//   await db.run(updateMovQuery)
//   response.send('Movie Details Updated')
// })

// // api5 DEL
// app.delete('/movies/:movieId/', async (request, response) => {
//   const {movieId} = request.params
//   const deleteMovQuery = `
//     DELETE FROM
//       movie
//     WHERE
//       movie_id = ${movieId};`
//   await db.run(deleteMovQuery)
//   response.send('Movie Removed')
// })

// // /api6  GET
// app.get('/directors/', async (request, response) => {
//   const getDirQuery = `
//     SELECT *
//     FROM
//     director;`
//   const dir = await db.all(getDirQuery)
//   response.send(dir.map(eachDir => convertDirObjecttoResponseObject(eachDir)))
// })

// // /api7  GET
// app.get('/directors/:directorId/movies/', async (request, response) => {
//   const {directorId} = request.params
//   const getDirQuery = `
//     SELECT
//     movie_name
//     FROM
//     movie
//     where
//      director_id=${directorId};`
//   const moviesArray = await db.all(getDirQuery)
//   response.send(
//     moviesArray.map(eachMovie => ({movieName: eachMovie.movie_name})),
//   )
// })
// module.exports = app
