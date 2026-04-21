const insuranceForm = document.getElementById("insuranceForm");
const result = document.getElementById("result");
const contactForm = document.getElementById("contactForm");

if (insuranceForm && result) {
  insuranceForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const insuranceType = document.getElementById("insuranceType").value;
    const insuranceAmount = parseFloat(document.getElementById("insuranceAmount").value);
    const insurancePeriod = parseFloat(document.getElementById("insurancePeriod").value);

    let rate = 0;

    switch (insuranceType) {
      case "auto":
        rate = 0.05;
        break;
      case "property":
        rate = 0.03;
        break;
      case "health":
        rate = 0.04;
        break;
      case "travel":
        rate = 0.02;
        break;
      default:
        rate = 0;
    }

    const totalPrice = (insuranceAmount * rate * insurancePeriod) / 12;

    result.textContent =
      "Примерная стоимость страхового полиса: " +
      totalPrice.toFixed(2) +
      " руб.";
  });
}

if (contactForm) {
  contactForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const nameInput = document.getElementById("name");
    const userName = nameInput ? nameInput.value.trim() : "Пользователь";

    alert(`Спасибо, ${userName}! Ваше сообщение успешно отправлено.`);
    contactForm.reset();
  });
}
