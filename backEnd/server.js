const express = require("express");
const app = express();
const port = 4000;
const { Sequelize, DataTypes, Op } = require("sequelize");
app.use(express.json());
const cors = require("cors")
app.use(cors())

const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: "./database.sqlite",
});

const Movies = sequelize.define("Movie", {
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },

  genre: DataTypes.STRING,
  director: DataTypes.STRING,
  description: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  release_year: DataTypes.INTEGER,
  runtime_minutes: DataTypes.INTEGER,

  is_featured: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
});

sequelize.sync();

app.get("/movies", async (req, res) => {

  const whereFilter = {};

  if (req.query.search) {
    whereFilter[Op.or] = {
      title: { [Op.like]: `%${req.query.search}%` },
      director: { [Op.like]: `%${req.query.search}%` },
    };
  }

  if (req.query.genre) {
    whereFilter.genre = req.query.genre;
  }

  const limit = parseInt(req.query.limit) || 5;
  const page = parseInt(req.query.page) || 1;

  let getMovies = await Movies.findAndCountAll({
    where: whereFilter,
    limit: limit,
    offset: limit * (page - 1)
  });

  res.json({
    status: "success",
    data: getMovies.rows,
    pagination: {
      current_page: page,
      total_pages: Math.ceil(getMovies.count / limit),
      total_items: getMovies.count,
      limit: limit,
    },
  });
});

app.get("/movies/:id", async (req, res) => {
  let getMovie = await Movies.findByPk(req.params.id);

  if (!getMovie) {
    res.status(404).json({
      status: "error",
      message: "Movie not found.",
    });
  }
  res.json(getMovie);
});

app.post("/movie", async (req, res) => {

  let acceptedGenres = [
    "Drama", "Thriller", "Comedy", "Sci-Fi", "Animation", "Documentary"
  ]

  if (
    !req.body.title ||
    !req.body.genre ||
    !req.body.director ||
    !req.body.release_year ||
    !req.body.runtime_minutes
  ) {
    return res.status(422).json({
      status: "error",

      message: "Validation failed Required fields are missing or invalid.",
    });
  }

  if(!acceptedGenres.includes(req.body.genre)){
    return res.status(422).json({
      status: "error",
      message: "Invalid genre"
    })
  }

  if((req.body.release_year).toString().length <4 || (req.body.release_year) > 2026){
    return res.status(422).json({
      status: "error",
      message: "Enter a valid release year."
    })
  }

  let findUniqueCount = await Movies.count({
    where: {
      title: req.body.title,
    },
  });

  if (findUniqueCount > 0) {
    return res.status(422).json({
      status: "error",
      message: "Validaton failed. Movie with the same title already exists.",
    });
  }

  let movie = await Movies.create({
    title: req.body.title,
    genre: req.body.genre,
    director: req.body.director,
    description: req.body.description,
    release_year: req.body.release_year,
    runtime_minutes: req.body.runtime_minutes,
    is_featured: req.body.is_featured,
  });

  res.json(movie);
});

app.put("/movies/:id", async (req, res) => {
  let movie = await Movies.findByPk(req.params.id);

  if (!movie) {
    return res.status(404).json({
      status: "error",
      message: "Movie does not exist.",
    });
  }

  if (
    !req.body.title ||
    !req.body.genre ||
    !req.body.director ||
    !req.body.release_year ||
    !req.body.runtime_minutes
  ) {
    return res.status(422).json({
      status: "error",

      message: "Validation failed Required fields are missing or invalid.",
    });
  }

  if (req.body.title !== movie.title) {
    let findUniqueCount = await Movies.count({
      where: {
        title: req.body.title,
      },
    });
    if (findUniqueCount > 0) {
      return res.status(422).json({
        status: "error",
        message: "Validaton failed. Movie with the same title already exists.",
      });
    }
  }

  movie.update({
    title: req.body.title,
    genre: req.body.genre,
    director: req.body.director,
    description: req.body.description,
    release_year: req.body.release_year,
    runtime_minutes: req.body.runtime_minutes,
    is_featured: req.body.is_featured,
  });

  res.json({
    status: "success",
    message: "Movie updated successfully.",
  });
});

app.delete("/movie/:id", async (req, res) => {
  let movie = await Movies.findByPk(req.params.id);

  if (!movie) {
    return res.status(404).json({
      status: "error",
      message: "Movie does not exist",
    });
  } else {
    await movie.destroy();
    return res.status(200).json({
      status: "success",
      message: "Movie deleted successfully",
    });
  }
});

app.post("/movies/:id/featured", async (req, res) => {
  let movie = await Movies.findByPk(req.params.id);
  let updatedMovie = null;

  if (!movie) {
    return res.status(404).json({
      status: "error",
      message: "Movie does not exist",
    });
  } else {
    updatedMovie = await movie.update({
      is_featured: !movie.is_featured,
    });
  }

  res.json({
    status: "success",
    message: "Movie featured status updated.",
    data: updatedMovie.is_featured,
  });
});

app.listen(port, () => {
  console.log(`Running on port ${port}`);
});
