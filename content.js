// content.js - Injected into web pages

console.log("NAS Fast Connect: Content script loaded.");

chrome.storage.local.get(['nasProfiles'], (data) => {
  const profiles = data.nasProfiles || [];
  if (profiles.length === 0) return;

  // Find a matching profile for the current URL
  const currentUrl = window.location.href;
  const activeProfile = profiles.find(profile => currentUrl.startsWith(profile.url));

  if (activeProfile) {
    console.log(`NAS Fast Connect: Match found for service "${activeProfile.name}". Looking for login form...`);

    // Intelligent form detection
    const passwordInputs = Array.from(document.querySelectorAll('input[type="password"]'));
    
    if (passwordInputs.length === 1) {
      const passField = passwordInputs[0];
      const form = passField.closest('form');
      
      // Look for the text/email input that precedes the password input
      const userField = form ? 
        form.querySelector('input[type="text"], input[type="email"]') :
        document.querySelector('input[type="text"], input[type="email"]');

      if (userField && passField) {
        // Auto-fill the credentials
        userField.value = activeProfile.user;
        passField.value = activeProfile.pass;
        
        // Dispatch events so React/Vue/Angular notice the change
        userField.dispatchEvent(new Event('input', { bubbles: true }));
        passField.dispatchEvent(new Event('input', { bubbles: true }));

        console.log("NAS Fast Connect: Credentials auto-filled.");

        // Find and click the submit button
        const submitBtn = form ? 
          form.querySelector('button[type="submit"], input[type="submit"]') :
          document.querySelector('button[type="submit"], input[type="submit"]');

        // Enable auto-submit after a short delay
        if (submitBtn) { 
          console.log("NAS Fast Connect: Auto-submitting form...");
          setTimeout(() => submitBtn.click(), 500); 
        }
      }
    }
  }
});
