const form = document.getElementById("regForm");
const list = document.getElementById("studentList");
const message = document.getElementById("message");
const fields = ["name", "department", "email", "club"];

// Basic format check: text@text.domain
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

let students = loadStudents();

function loadStudents() {
  try {
    return JSON.parse(localStorage.getItem("students")) || [];
  } catch {
    return [];
  }
}

function saveStudents() {
  try {
    localStorage.setItem("students", JSON.stringify(students));
  } catch {
    // Storage unavailable: the list still works until the page is closed
  }
}

function setError(field, text) {
  document.getElementById(field + "Error").textContent = text;
  document.getElementById(field).classList.toggle("invalid", text !== "");
}

function validate(data) {
  const errors = {
    name: data.name ? "" : "Name is required.",
    department: data.department ? "" : "Department is required.",
    email: "",
    club: data.club ? "" : "Please select a club."
  };

  if (!data.email) {
    errors.email = "Email is required.";
  } else if (!emailPattern.test(data.email)) {
    errors.email = "Enter a valid email address.";
  } else if (students.some(s => s.email === data.email && s.club === data.club)) {
    errors.email = "This email is already registered for this club.";
  }

  fields.forEach(f => setError(f, errors[f]));
  return fields.every(f => errors[f] === "");
}

function renderStudents() {
  list.innerHTML = "";

  students.forEach((student, index) => {
    const row = document.createElement("tr");

    fields.forEach(f => {
      const cell = document.createElement("td");
      cell.textContent = student[f]; // textContent prevents HTML injection
      row.appendChild(cell);
    });

    const actionCell = document.createElement("td");
    const removeButton = document.createElement("button");
    removeButton.textContent = "Remove";
    removeButton.addEventListener("click", () => {
      students.splice(index, 1);
      saveStudents();
      renderStudents();
      message.textContent = "";
    });
    actionCell.appendChild(removeButton);
    row.appendChild(actionCell);
    list.appendChild(row);
  });

  document.getElementById("count").textContent = students.length;
  document.getElementById("empty").hidden = students.length > 0;
}

form.addEventListener("submit", event => {
  event.preventDefault();
  message.textContent = "";

  const data = {};
  fields.forEach(f => data[f] = document.getElementById(f).value.trim());
  data.email = data.email.toLowerCase();

  if (!validate(data)) return;

  students.push(data);
  saveStudents();
  renderStudents();
  form.reset();
  message.textContent = `${data.name} registered for ${data.club}!`;
});

renderStudents();