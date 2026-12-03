
const button = document.getElementById("loadData");
const result = document.getElementById("result");

button.addEventListener("click", async () => {
    result.textContent = "Đang kết nối API...";

    try {
        const response = await fetch("/api/tacke");

        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        const data = await response.json();

        result.textContent = JSON.stringify(data, null, 2);
    } catch (error) {
        result.textContent = "Không thể kết nối API: " + error.message;
    }
});
