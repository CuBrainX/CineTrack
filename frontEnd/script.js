

const URL = "http://localhost:4000";

let numberDisplay = document.querySelector("#numberDisplay");
let searchInput = document.querySelector("#search");
let filterInput = document.querySelector("#filter");
let addData = document.querySelector(".addData");
let heading = document.querySelector(".heading");
let titleInput = document.querySelector("#titleInput");
let genreInput = document.querySelector("#genreInput");
let directorInput = document.querySelector("#directorInput");
let descriptionInput = document.querySelector("#descriptionInput");
let release_yearInput = document.querySelector("#releaseYearInput");
let runtime_minutesInput = document.querySelector("#runTimeInput");
let is_featuredInput = document.querySelector("#featuredInput");
let submit = document.querySelector(".submit");
let closeDialog = document.querySelector(".closeDialog");
let tableContainer = document.querySelector(".tableContainer");
let table = document.querySelector(".table");
let tableBody = document.querySelector("#tableBody");
let paginationBtn = document.querySelector(".paginationBtn");
let previousBtn = document.querySelector("#prev");
let nextBtn = document.querySelector("#next");
let dialog = document.querySelector(".dialog");
let editing = false;
let totalPages = 1;
let searching = "";
let filtering = "";
let page = 1;

addData.addEventListener("click", (e) => {
  e.preventDefault();
  dialog.showModal();
});

closeDialog.addEventListener("click", () => {
  dialog.close();
});

submit.addEventListener("click", () => {
  addMovie();
});

async function getMovies() {
  let response = await fetch(
    `${URL}/movies?page=${page}&search=${searching}&genre=${filtering}`,
  );
  let data = await response.json();

  if (!response.ok) {
    alert("Error");
  } else {
    showAllMovies(data);
    totalPages = data.pagination.total_pages;
  }
}

async function addMovie() {
  let response = await fetch(`${URL}/movie`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: titleInput.value,
      genre: genreInput.value,
      director: directorInput.value,
      description: descriptionInput.value,
      release_year: Number(release_yearInput.value),
      runtime_minutes: Number(runtime_minutesInput.value),
      is_featured: is_featuredInput.checked,
    }),
  });

  let data = await response.json();
  console.log(data);

  if (!response.ok) {
    alert("Error");
  }
}

function showMovie(movie) {
  let row = document.createElement("tr");
  row.classList.add("data");
  row.innerHTML = `
  <td class="Id">${movie.id}</td>
          <td class="title">${movie.title}</td>
          <td class="genre">${movie.genre}</td>
          <td class="director">${movie.director}</td>
          <td class="description">${movie.description}</td>
          <td class="releaseYear">${movie.release_year}</td>
          <td class="runtimeMinutes">${movie.runtime_minutes}</td>
          <td class="featured">${movie.is_featured}</td>
          <td class="actionsBtn">
          <button class="editBtn">Edit</button> 
          <button class="deleteMovie">Delete</button>
          <button class="featuredBtn">${movie.is_featured ? "Remove Featured" : "Mark Featured"}</button>
  `;
  tableBody.appendChild(row);
  

  row.querySelector(".deleteMovie").addEventListener("click", () => {
    deleteMovie(movie)
  });

  row.querySelector('')
}

async function deleteMovie(movie) {
  let response = await fetch(`${URL}/movie/${movie.id}`, {
    method: "DELETE"
  })

  if(!response.ok){
    alert("Movie not found.")
  }else{
    getMovies()
  }
}

function showAllMovies(data) {
  tableBody.innerHTML = "";
  data.data.forEach((movie) => {
    showMovie(movie);
  });

  console.log("feagfe");
}

filterInput.addEventListener("change", () => {
  filtering = filterInput.value;
  getMovies();
});

searchInput.addEventListener("input", () => {
  searching = searchInput.value;
  getMovies();
});

previousBtn.addEventListener("click", () => {
  page -= 1;
  numberDisplay.innerHTML = page;
  if (page < 1) {
    alert("No more available pages.");
  }
});

nextBtn.addEventListener("click", () => {
  if(page<totalPages){
    page += 1;
  numberDisplay.innerHTML = page;
  }else{
    alert("No more pages availablee")
  }
  

});

getMovies();
