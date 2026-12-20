
const form = document.getElementById("searchForm");
const results = document.getElementById("results");
const loading = document.getElementById("loading");
let card_attributeCHart ;
let card_swipe ; 

form.addEventListener("submit", async function(event) {
    event.preventDefault();

    let userSearch = document.getElementById("cardSearch").value.trim();

    
    if(card_swipe){
        card_swipe.destroy(true,true)
        card_swipe = null;
    }
    results.innerHTML = "";
    loading.textContent = "Searching...";

    let apiURL = `/api/cards?fname=${encodeURIComponent(userSearch)}`;

    try {
        let response = await fetch(apiURL);

        if (!response.ok) {
            throw new Error("No matching cards found.");
        }

        let data = await response.json();

        let cardattribute_count  = {
            DARK: 0 , 
            LIGHT: 0 ,
            FIRE: 0 , 
            WATER: 0 , 
            EARTH: 0 , 
            WIND: 0 ,
            DIVINE: 0 , 
        }; 

        data.data.forEach(function(card){
            if (Object.hasOwn(cardattribute_count , card.attribute)){
                cardattribute_count[card.attribute]++;
            }
        })

        if (card_attributeCHart){
            card_attributeCHart.destroy();

        }

        card_attributeCHart = new Chart(
            document.getElementById("card_attributeCHart"),{
                type: "bar",

                data: {
                    labels: Object.keys(cardattribute_count),
                    datasets: [{
                        label: "Amount of Cards by Attribute" , 
                        data: Object.values(cardattribute_count),
                        backgroundColor: [
                            "purple","gold","red","blue","brown",
                            "green" , "orange"
                        ]
                    }]
                },
                options: {
                    responsive: true , 
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: {
                                precision: 0
                            }
                        }
                    }
                }
            }
        )





        loading.textContent = "";

        data.data.forEach(function(card) {
            let cardDiv = document.createElement("div");

            cardDiv.classList.add("swiper-slide")

            let name = document.createElement("h2");
            name.textContent = card.name;

            let image = document.createElement("img");
            image.src = card.card_images[0].image_url_small;
            image.width = 150;
            image.alt = card.name;

            let type = document.createElement("p");
            type.textContent = "Type: " + card.type;

            let stats = document.createElement("p");
            stats.textContent = "ATK: " + (card.atk ?? "N/A")
                + " | DEF: " + (card.def ?? "N/A");

            cardDiv.appendChild(name);
            cardDiv.appendChild(image);
            cardDiv.appendChild(type);
            cardDiv.appendChild(stats);

            results.appendChild(cardDiv);

            
            })
        card_swipe = new Swiper(".swiper", {
                slidesPerView: 3 , 
                spaceBetween:20 , 

                navigation: {
                    nextEl: ".swiper-button-next",
                    prevEl : ".swiper-button-last"

                },

                pagination: {
                    el: ".swiper-pagination",
                    type: "fraction"
                }

        });

    } catch (error) {
        loading.textContent = "";
        results.textContent = error.message;
        console.error(error);
    }
});
