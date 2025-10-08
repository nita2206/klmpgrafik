(function () {
  const answers = {
    q1: 'a', q2: 'b', q3: 'b', q4: 'b', q5: 'b',
    q6: 'b', q7: 'b', q8: 'b', q9: 'b', q10: 'a'
  };
  let attempts = 0;

  function checkQuiz() {
    attempts++;
    let score = 0;

    for (let key in answers) {
      const options = document.querySelectorAll(`input[name=${key}]`);
      options.forEach(opt => {
        opt.parentElement.style.color = "";
        opt.parentElement.style.fontWeight = "normal";
        if (opt.checked) {
          if (opt.value === answers[key]) {
            opt.parentElement.style.color = "green";
            score++;
          } else {
            opt.parentElement.style.color = "red";
          }
        }
      });

      if (attempts >= 3) {
        const correct = document.querySelector(
          `input[name=${key}][value=${answers[key]}]`
        );
        if (correct && correct.parentElement) {
          correct.parentElement.style.color = "green";
          correct.parentElement.style.fontWeight = "bold";
        }
      }
    }

    const resultEl = document.getElementById("quizResult");
    if (resultEl) {
      resultEl.innerText =
        `Skor Anda: ${score} / ${Object.keys(answers).length} (Percobaan ke-${attempts})`;
    }
  }

  function resetQuiz() {
    attempts = 0;
    const resultEl = document.getElementById("quizResult");
    if (resultEl) resultEl.innerText = "";

    for (let key in answers) {
      const options = document.querySelectorAll(`input[name=${key}]`);
      options.forEach(opt => {
        opt.checked = false;
        opt.parentElement.style.color = "";
        opt.parentElement.style.fontWeight = "normal";
      });
    }
  }

  window.checkQuiz = checkQuiz;
  window.resetQuiz = resetQuiz;
})();