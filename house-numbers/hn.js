(function(){
  /* Same Web3Forms key as site.js: reservations are emailed to the firm's inbox. */
  var KEY = "15971d74-013d-495a-9956-acf8b0bc31f1";
  var PRICE = {1:"£38", 2:"£48", 3:"£58"}, NAMES = {rust:"rust red", teal:"sea teal", ochre:"ochre"};
  var $ = function(id){ return document.getElementById(id); };
  var num = $("num"), wall = $("wall"), plaque = $("plaque"), form = $("res"), err = $("r-err"), go = $("r-go"), sending = false;
  var from = (new URLSearchParams(location.search).get("from") || "").replace(/[^\w-]/g, "").slice(0, 30);

  function colour(){ return document.querySelector('[name="colour"]:checked').value; }
  function summary(){ return "Number " + num.value + " in " + NAMES[colour()] + ", " + PRICE[num.value.length]; }
  function draw(){
    num.value = num.value.replace(/\D/g, "").slice(0, 3);
    var v = num.value, c = colour(), n = v.length;
    plaque.textContent = "";
    v.split("").forEach(function(d){
      var i = document.createElement("i");
      i.style.backgroundImage = "url(digits-" + c + ".jpg)";
      i.style.backgroundPosition = (d / 9 * 100) + "% 0";
      plaque.appendChild(i);
    });
    wall.setAttribute("aria-label", n ? "Number " + v + " in " + NAMES[c] + " concrete on a pale wall" : "A pale wall with no number yet");
    $("price").textContent = n ? PRICE[n] : "From £38";
    $("size").textContent = (n ? n * 75 + " × 150 mm, " : "") + "UK mainland delivery included";
    $("chosen").textContent = n ? summary() : "Type your number first";
  }
  num.addEventListener("input", draw);
  Array.prototype.forEach.call(document.querySelectorAll('[name="colour"]'), function(r){ r.addEventListener("change", draw); });
  draw();

  function fail(text, el){ err.textContent = text; err.hidden = false; if (el) el.focus(); }
  form.addEventListener("submit", function(e){
    e.preventDefault();
    if (sending) return;
    var name = $("r-name").value.trim(), email = $("r-email").value.trim(), note = $("r-note").value.trim();
    if (!num.value) return fail("Type your house number at the top of the page.", num);
    if (!name) return fail("Add your name.", $("r-name"));
    if (!/^\S+@\S+\.\S+$/.test(email)) return fail("Add an email address we can reply to.", $("r-email"));
    err.hidden = true; sending = true; go.disabled = true; go.textContent = "Sending…";
    var pick = summary();
    fetch("https://api.web3forms.com/submit", { method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({ access_key: KEY, subject: "House number reservation: " + pick, from_name: "Thoughtful house numbers",
        name: name, replyto: email, botcheck: form.querySelector('[name="botcheck"]').checked,
        message: pick + "\n\nName: " + name + "\nEmail: " + email + (note ? "\nNote: " + note : "") + (from ? "\nCame from: " + from : "") + "\n\nNo payment taken. Reply to confirm price and date." }) })
      .then(function(r){ return r.json(); })
      .then(function(j){ if (!j.success) throw 0;
        form.hidden = true; $("r-said").textContent = pick + ". We'll email " + email + " to confirm we can make it and when. There's nothing to pay yet.";
        $("r-done").hidden = false; $("r-done").focus(); })
      .catch(function(){ sending = false; go.disabled = false; go.textContent = "Reserve, no payment";
        fail("That didn't send. Please try again, or email hello@thoughtfulconstruction.co.uk."); });
  });
})();
