const notes = document.getElementById("notes");

const addForm = document.getElementById("addForm");
const todoInput = document.getElementById("todoInput");
const plusBtn = document.getElementById("plusBtn");

const search = document.getElementById("search");

const allBtn = document.getElementById("allBtn");
const pendingBtn = document.getElementById("pendingBtn");
const completedBtn = document.getElementById("completedBtn");

const allCount = document.getElementById("allCount");
const pendingCount = document.getElementById("pendingCount");
const completedCount = document.getElementById("completedCount");

const message = document.getElementById("message");

const api = "https://dummyjson.com/todos";

let todos = [];
let currentFilter = "all";

const colors = ["yellow", "blue", "pink", "orange"];


// GET - API থেকে Todo আনা

async function getTodos() {
    message.textContent = "Loading...";

    try {
        const response = await fetch(api + "?limit=11");

        if (!response.ok) {
            throw new Error();
        }

        const data = await response.json();

        todos = data.todos;

        message.textContent = "";

        showTodos();

    } catch (error) {
        message.textContent = "Todos could not be loaded.";
    }
}


// Todo screen এ দেখানো

function showTodos() {

    notes.innerHTML = "";

    let filteredTodos = todos;

    if (currentFilter === "pending") {
        filteredTodos = todos.filter(function(todo) {
            return todo.completed === false;
        });
    }

    if (currentFilter === "completed") {
        filteredTodos = todos.filter(function(todo) {
            return todo.completed === true;
        });
    }

    const searchText = search.value.toLowerCase();

    filteredTodos = filteredTodos.filter(function(todo) {
        return todo.todo.toLowerCase().includes(searchText);
    });


    filteredTodos.forEach(function(todo, index) {

        const note = document.createElement("div");

        note.className = "note " + colors[index % 4];

        const title = document.createElement("p");

        title.textContent = todo.todo;

        const statusBtn = document.createElement("button");

        if (todo.completed === true) {
            statusBtn.textContent = "Undo";
        } else {
            statusBtn.textContent = "Done";
        }

        const deleteBtn = document.createElement("button");

        deleteBtn.textContent = "Delete";

        statusBtn.addEventListener("click", function() {
            updateTodo(todo);
        });

        deleteBtn.addEventListener("click", function() {
            deleteTodo(todo);
        });

        note.appendChild(title);
        note.appendChild(statusBtn);
        note.appendChild(deleteBtn);

        notes.appendChild(note);

    });


    allCount.textContent = todos.length;

    pendingCount.textContent = todos.filter(function(todo) {
        return todo.completed === false;
    }).length;

    completedCount.textContent = todos.filter(function(todo) {
        return todo.completed === true;
    }).length;

    if (filteredTodos.length === 0) {
        message.textContent = "No todos found.";
    } else {
        message.textContent = "";
    }
}


// POST - নতুন Todo যোগ করা

async function addTodo(event) {

    event.preventDefault();

    const newText = todoInput.value.trim();

    if (newText === "") {
        message.textContent = "Please write a todo.";
        return;
    }

    try {
        const response = await fetch(api + "/add", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                todo: newText,
                completed: false,
                userId: 1
            })

        });

        if (!response.ok) {
            throw new Error();
        }

        const data = await response.json();

        todos.push(data);

        todoInput.value = "";

        showTodos();

    } catch (error) {
        message.textContent = "Todo could not be added.";
    }
}


// PUT - Todo status পরিবর্তন করা

async function updateTodo(todo) {

    try {
        const response = await fetch(api + "/" + todo.id, {

            method: "PUT",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                completed: !todo.completed
            })

        });

        if (!response.ok) {
            throw new Error();
        }

        const data = await response.json();

        todo.completed = data.completed;

        showTodos();

    } catch (error) {
        message.textContent = "Todo could not be updated.";
    }
}


// DELETE - Todo মুছে ফেলা

async function deleteTodo(todo) {

    try {
        const response = await fetch(api + "/" + todo.id, {

            method: "DELETE"

        });

        if (!response.ok) {
            throw new Error();
        }

        const data = await response.json();

        if (data.isDeleted === true) {

            const index = todos.indexOf(todo);

            todos.splice(index, 1);

            showTodos();
        }

    } catch (error) {
        message.textContent = "Todo could not be deleted.";
    }
}


// Form submit

addForm.addEventListener("submit", addTodo);


// Plus button

plusBtn.addEventListener("click", function() {
    todoInput.focus();
});


// Search

search.addEventListener("input", showTodos);


// All button

allBtn.addEventListener("click", function() {
    currentFilter = "all";
    showTodos();
});


// Pending button

pendingBtn.addEventListener("click", function() {
    currentFilter = "pending";
    showTodos();
});


// Completed button

completedBtn.addEventListener("click", function() {
    currentFilter = "completed";
    showTodos();
});


// প্রথমবার API থেকে data আনা

getTodos();