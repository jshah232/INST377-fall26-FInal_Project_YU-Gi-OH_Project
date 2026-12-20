
const form = document.getElementById("searchForm");
const results = document.getElementById("results");
const loading = document.getElementById("loading");




form.addEventListener("submit", async function(event) {
    event.preventDefault();

    let userSearch = document.getElementById("cardSearch").value.trim();

    results.innerHTML = "";

    if (userSearch === "") {
        results.textContent = "Please enter a card name.";
        return;
    }

    loading.textContent = "Searching for card prices...";

    let apiURL = `/api/cards?fname=${encodeURIComponent(userSearch)}`;

    try {
        let response = await fetch(apiURL);
        let data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Unable to retrieve prices.");
        }

        data.data.forEach(function(card) {
            let cardDiv = document.createElement("div");

            let fav_button = document.createElement("button");
            fav_button.textContent = "Save this to fav card list "
            let name = document.createElement("h2");
            name.textContent = card.name;

            let image = document.createElement("img");
            image.src = card.card_images[0].image_url_small;
            image.width = 150;
            image.alt = card.name;

            let prices = card.card_prices?.[0];

            console.log(prices)

            fav_button.addEventListener("click" , async function(){
                const adding_fav_card = {
                    card_id: card.id,
                    card_name: card.name,
                    image_url: card.card_images[0].image_url_small , 
                    tcg_price: prices?.tcgplayer_price ?? null , 
                    ebay_price: prices?.ebay_price ?? null 
                }

                const card_fav_response = await fetch ("/api/favorites" , {
                    method: "POST",
                    headers: {
                        "Content-Type" : "application/json"
                    },
                    body:JSON.stringify(adding_fav_card)
                });
                if(card_fav_response.ok){
                    fav_button.textContent = "Card Saved"
                    display_fav_cards()
                }else{
                    fav_button.textContent = "Unable to save"
                }
            })

            let tcgPrice = document.createElement("p");
            tcgPrice.textContent = "TCGplayer: $" +
                (prices?.tcgplayer_price ?? "Unavailable");

            let ebayPrice = document.createElement("p");
            ebayPrice.textContent = "eBay: $" +
                (prices?.ebay_price ?? "Unavailable");

            // Display different card editions
            let editions = document.createElement("div");

            let editionTitle = document.createElement("h3");
            editionTitle.textContent = "Card Editions";
            editions.appendChild(editionTitle);

            if (card.card_sets) {
                card.card_sets.forEach(function(set) {
                    let setInfo = document.createElement("p");

                    setInfo.textContent =
                        set.set_name +
                        " (" + set.set_rarity + ")" +
                        " - Estimated Price: $" + set.set_price;

                    editions.appendChild(setInfo);
                });
            } else {
                editions.textContent = "No edition information available.";
            }

            let buyLink = document.createElement("a");

            buyLink.href =
                `https://www.tcgplayer.com/search/yugioh/product?q=${encodeURIComponent(card.name)}`;

            buyLink.textContent = "Shop on TCGplayer";
            buyLink.target = "_blank";
            buyLink.rel = "noopener noreferrer";

            cardDiv.appendChild(name);
            cardDiv.appendChild(image);
            cardDiv.appendChild(tcgPrice);
            cardDiv.appendChild(ebayPrice);
            cardDiv.appendChild(fav_button);
            cardDiv.appendChild(editions);
            cardDiv.appendChild(buyLink);

            results.appendChild(cardDiv);

            
        });

    } catch (error) {
        results.textContent = "Error: " + error.message;
        console.error(error);

    } finally {
        loading.textContent = "";
    }
});

async function display_fav_cards(){
    const fav_results = document.getElementById("favorites")

    const fav_responses = await fetch("/api/favorites")

    const fav_card_data = await fav_responses.json();

    fav_results.innerHTML = "";

    fav_card_data.data.forEach(function(card){
        let name = document.createElement("p")
        name.textContent = card.card_name;

        fav_results.appendChild(name)
    })
}

display_fav_cards();