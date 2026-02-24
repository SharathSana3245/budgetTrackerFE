// CLIENT-SIDE SCRIPT - Run this in browser console (F12)
// Make sure you're logged in first!

const API_URL = "http://localhost:4000/api";
const ACCESS_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5N2YwMGIyMzJkZDY1ZDA0NDExMTY3ZiIsImlhdCI6MTc2OTkzMjYyMSwiZXhwIjoxNzY5OTMzNTIxfQ.16XMqPIQJlbAPRdTqH2VOT1TyE4O8Qq2I6e-bPCVFFY";

// Sample expenses data
const categories = ["Food", "Transport", "Entertainment", "Shopping", "Bills", "Healthcare", "Education", "Other"];
const descriptions = {
  Food: ["Breakfast", "Lunch", "Dinner", "Groceries", "Snacks", "Coffee"],
  Transport: ["Uber", "Gas", "Bus ticket", "Train fare", "Parking"],
  Entertainment: ["Movie", "Concert", "Games", "Streaming", "Books"],
  Shopping: ["Clothes", "Shoes", "Electronics", "Accessories", "Gifts"],
  Bills: ["Electricity", "Water", "Internet", "Phone", "Rent"],
  Healthcare: ["Medicine", "Doctor visit", "Gym", "Vitamins"],
  Education: ["Books", "Course fee", "Supplies", "Tuition"],
  Other: ["Misc expense", "Emergency", "Repair", "Donation"]
};

// Generate and add expenses
async function addSampleExpenses() {
  const expenses = [];
  const currentDate = new Date();
  
  // Generate 5-10 expenses per month for the last 6 months
  for (let monthsAgo = 0; monthsAgo < 6; monthsAgo++) {
    const numExpenses = Math.floor(Math.random() * 6) + 5; // 5-10 expenses
    
    for (let i = 0; i < numExpenses; i++) {
      const category = categories[Math.floor(Math.random() * categories.length)];
      const description = descriptions[category][Math.floor(Math.random() * descriptions[category].length)];
      
      // Random date within that month
      const expenseDate = new Date(currentDate);
      expenseDate.setMonth(currentDate.getMonth() - monthsAgo);
      expenseDate.setDate(Math.floor(Math.random() * 28) + 1);
      
      // Random amount between 100 and 5000
      const amount = Math.floor(Math.random() * 4900) + 100;
      
      expenses.push({
        category,
        description,
        amount,
        date: expenseDate.toISOString().split('T')[0]
      });
    }
  }

  console.log(`\n📊 Adding ${expenses.length} sample expenses...`);

  let successCount = 0;
  let errorCount = 0;

  for (const expense of expenses) {
    try {
      const response = await fetch(`${API_URL}/expenses`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${ACCESS_TOKEN}`
        },
        body: JSON.stringify(expense),
        credentials: "include"
      });

      if (response.ok) {
        successCount++;
        console.log(`✅ Added: ${expense.description} - ₹${expense.amount} (${expense.date})`);
      } else {
        errorCount++;
        const errorText = await response.text();
        console.error(`❌ Failed: ${expense.description} - ${response.status} ${errorText}`);
      }
    } catch (error) {
      errorCount++;
      console.error(`❌ Error adding expense:`, error);
    }
    
    // Small delay to avoid overwhelming the server
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  console.log(`\n✨ Done!`);
  console.log(`✅ Successfully added: ${successCount} expenses`);
  console.log(`❌ Failed: ${errorCount} expenses`);
  console.log(`\n🔄 Refresh the page to see all expenses!`);
}

// Run the function
addSampleExpenses();
