// Test script for bulk-add endpoint
const testBulkAdd = async () => {
  try {
    const response = await fetch('http://localhost:5000/api/cart/bulk-add', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // Note: This requires a valid session, so run from browser console
      },
      credentials: 'include',
      body: JSON.stringify({
        items: [
          {
            productId: 'test-product-1',
            productName: 'Test Product 1',
            quantity: 1,
            price: 100,
            currency: 'AED',
            notes: 'Test item 1'
          }
        ],
        projectInfo: {
          company: 'Test Company',
          location: 'Test Location',
          projectDescription: 'Test Project Description',
          siteSurveyId: 'test-survey-id',
          siteSurveyTitle: 'Test Survey'
        },
        autoSaveExisting: false
      })
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ Success! Bulk add is working:', data);
    } else {
      console.error('❌ Error:', data);
    }
  } catch (error) {
    console.error('❌ Request failed:', error);
  }
};

// To run this test, copy and paste the testBulkAdd function into browser console
// while logged in to the application, then call testBulkAdd()
console.log('Test script ready. Copy the testBulkAdd function to browser console and run testBulkAdd()');
console.log('Make sure you are logged in to the application first.');