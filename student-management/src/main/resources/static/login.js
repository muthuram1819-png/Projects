const API_URL = "/users/login";

document.getElementById("loginForm").addEventListener("submit", async function (e) {

    e.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    try {

        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                username: username,
                password: password
            })
        });

        if (response.ok) {

            const user = await response.json();

            localStorage.setItem("loggedInUser", JSON.stringify(user));

            window.location.href = "index.html";

        } else {

            document.getElementById("message").textContent =
                "Invalid username or password";
        }

    } catch (error) {

        console.error(error);

        document.getElementById("message").textContent =
            "Backend connection failed";
    }
});