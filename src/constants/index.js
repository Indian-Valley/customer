
export const SUPABASE_URL = "https://odpdzsilykpoghnlmdgc.supabase.co";
export const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9kcGR6c2lseWtwb2dobmxtZGdjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzY4OTAwODgsImV4cCI6MjA1MjQ2NjA4OH0.biu_8eoqtMdC_pFAf4tXggYMonU25aPPh6JteHpF9DM";

export const URLs = {
    rateUs: 'https://play.google.com/store/apps/details?id=com.fooddeliveryapp.fooddeliveryapp',
    privacyPolicy: 'https://fooddeliveryapp.com/privacy-policy',
    contactUs: 'https://fooddeliveryapp.com/contact-us',
    faq: 'https://fooddeliveryapp.com/faq',
    aboutUs: 'https://fooddeliveryapp.com/about-us',
    termsAndConditions: 'https://fooddeliveryapp.com/terms-and-conditions',
}

export const featured = [
    {
        id: 1,
        title: "Featured Dishes",
        category: "Traditional Dishes",
        description: "Our most ordered items.",
        items: [
            {
                id: 1,
                name: "Chicken Tikka Masala",
                description: "Diced marinated chicken in a sweet masala sauce.",
                price: 9.99,
                image: require('../../assets/images/dishes/curry.jpeg'),
                navTo: 'menu'
            }, {
                id: 2,
                name: "Valley Special Biryani",
                description: "Chicken tikka, mushrooms, and prawn mixed in a biryani.",
                price: 9.99,
                image: require('../../assets/images/dishes/biryani.jpg'),
                navTo: 'menu'
            },{
                id: 3,
                name: "Lamb Samosas",
                description: "A portion of 2 samosas filled with minced meat, peas, and potatoes",
                price: 9.99,
                image: require('../../assets/images/dishes/somosa.jpeg'),
                navTo: 'menu'
            },{
                id: 4,
                name: "Valley Special Naan",
                description: "A naan bread stuffed with minced meat, and covered in diced chillis and garlic",
                price: 9.99,
                image: require('../../assets/images/dishes/naan.jpeg'),
                navTo: 'menu'
            },
        ]
    }
]

export const info = {
    location: {
        address: {
            line1: "Indian Valley",
            line2: "59 Cotmandene Crescent",
            town: "Orpington",
            postcode: "BR5 2RA"
        },
        lat: 51.4048267,
        lng: 0.1052765
    },
    phone: "020 8300 9099",
}