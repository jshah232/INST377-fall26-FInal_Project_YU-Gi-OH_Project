require("dotenv").config();

const express = require("express")

const app = express()

const {createClient} = require("@supabase/supabase-js")

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
)


app.use(express.json())
app.use(express.static(__dirname + '/public'));

app.get("/", (req, res) => {
    res.sendFile("public/about_page.html", { root: __dirname });
});

app.get("/api/cards", async (req, res) => {
    const userSearch = req.query.fname;
    
    if(typeof userSearch !== "string" || !userSearch.trim()){
        return res.status(400).json({
            error: "Enter the card name"
        })
    }

    const search_broadly = userSearch.trim().toLowerCase().split(/[\s-]+/)
    const apiURl = `https://db.ygoprodeck.com/api/v7/cardinfo.php?fname=${encodeURIComponent(search_broadly[0])}`;

    try{
        const response = await fetch(apiURl);
        const data = await response.json();

        if(!response.ok){
            return res.status(response.status).json({
                error: data.error || "Unable to find "
            })
        }

        const broadly_filter_cards = data.data.filter(function(card){
            const cardName = card.name.toLowerCase();

            return search_broadly.every(function(word){
                return cardName.includes(word)
            })
        });

        res.json({data: broadly_filter_cards })
    } catch(error){
        console.error(error);

        res.status(502).json({
            error: "unable to find info on this card "
        })
    }
}) 

app.get("/api/favorites", async (req, res) => {
    try {
        const{data ,error} = await supabase
        .from("YU-GI-Oh card fav list")
        .select("*")

        if (error){
            console.error(error)
            return res.status(500).json({
                error:"Cant find card"
            })
        }
        res.json({data:data})
    } catch(error){
        console.error(error)
        res.status(500).json({
            error:"Error something went wrong"
        })
    }
})
app.post("/api/favorites" , async(req,res)=>{
    const {card_id , card_name, image_url , tcg_price , ebay_price} = req.body
    try{
        const{error} = await supabase.from("YU-GI-Oh card fav list")
        .insert({
            card_id,
            card_name,
            image_url,
            tcg_price,
            ebay_price
        })

        if(error){
            console.error(error)
            return res.status(500).json({
                error:"this card cannot be added to fav "
            })
        }

        res.status(201).json({
            message: "This card is added to fav"
        })
    }catch(error){
        console.error(error)
        res.status(500).json({
            error: "An error has occured "
        })
    }
})


const PORT  = process.env.PORT || 3000;

app.listen(PORT , () => {console.log(`This specific server is running on http://localhost:${PORT}`)})