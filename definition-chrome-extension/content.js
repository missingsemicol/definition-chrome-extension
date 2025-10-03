let activeToolTip = null;
async function loadToolTip() {

    if (activeToolTip){
        activeToolTip.remove();
        activeToolTip = null;
    }

    let res = await fetch(chrome.runtime.getURL("tooltip.html"));
    let html = await res.text();
    let container = document.createElement("div");
    container.innerHTML = html;
    let tooltip = container.firstElementChild;
    document.body.appendChild(tooltip);
    activeToolTip = tooltip;
    return tooltip;
}

async function showDefinition(word, x, y) {
    let tooltip = await loadToolTip();
    
    try{
    let res = await fetch (`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
    if (!res.ok) throw new Error("Word not found");
    let data = await res.json();
    let meaning = data[0]?.meanings[0]?.definitions[0]?.definition || "Definition not found.";
    tooltip.querySelector("#text").innerText = meaning;
    } catch(error) {
        tooltip.querySelector("#text").innerText="Definition not found.";
    }

    tooltip.style.position = "absolute";
    tooltip.style.left = x + "px";
    tooltip.style.top = y + "px";

    const handleClickOutside = (e) => {
        if(!tooltip.contains(e.target)) {
            tooltip.remove();
            document.removeEventListener("mousedown", handleClickOutside);
        }
    };
    document.addEventListener("mousedown", handleClickOutside);

}

document.addEventListener("mouseup", e => {
    let word = window.getSelection().toString().trim();
     word = word.replace(/[^\w'-]/g, "");
    if(word && word.split(" ").length === 1){
        showDefinition(word, e.pageX + 10, e.pageY + 10);
    }
});
    



