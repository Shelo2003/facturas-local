function showToast(message, type = "success") {

  const toast = document.getElementById("toast");

  if (!toast) {
    console.log("TOAST:", message);
    return;
  }

  toast.textContent = message;
  toast.className = "toast show " + type;

  setTimeout(() => {
    toast.className = "toast";
  }, 2500);
}