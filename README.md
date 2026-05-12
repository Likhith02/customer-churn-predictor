# Customer Churn Predictor

This is a simple AI/ML project I built to predict if a customer might leave a company.

In business, when a customer stops using a product or service, it is called **churn**.

So the main question of this project is:

**Is this customer likely to leave or stay?**

## What the app does

The app takes basic customer details like:

- how long they have been a customer
- how much they pay every month
- contract type
- number of support problems
- product usage
- payment issues
- engagement score

Then it shows:

- churn probability
- low, medium, or high risk
- the main reasons for the prediction
- simple actions to help keep the customer

## Algorithm used

I used an **interpretable weighted scoring model**.

In simple words, each warning sign gets a score.

For example:

- low usage increases risk
- many support tickets increase risk
- payment issues increase risk
- monthly contract increases risk
- high engagement lowers risk

The app combines all these scores and gives a final churn percentage.

## Why this is useful

Companies do not want to lose customers.

If a company can find risky customers early, they can help them before they leave.

For example, if a customer has many support issues, the company can contact them and fix the problem.

This project is useful because it shows:

- who may leave
- why they may leave
- what action the company can take

## How to run

Open `index.html` in a browser.

No API key is needed.
No backend is needed.
No installation is needed.

## What I learned

- feature engineering
- scoring customer behavior
- probability calculation
- churn prediction
- model explainability
- building an interactive web demo

## Files

- `index.html` - page structure
- `styles.css` - design
- `app.js` - churn prediction logic
- `data/sample-customers.js` - sample customer data
