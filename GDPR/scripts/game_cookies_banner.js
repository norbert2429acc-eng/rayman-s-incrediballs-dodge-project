// Data Layer
window.wa_data = window.wa_data || [];
window.wa_data.push({'domain': DOMAIN});
window.wa_data.push({'appId': MY_APP_ID});
window.wa_data.domain = DOMAIN;
window.wa_data.appId = MY_APP_ID;


window.onload = function() {
    adobeAnalytics.init(window.wa_data);
    console.log("CookiesBanner Check are initing....");

    // Get cookies
    var isConsentOptin = getCookie(COOKIE_USER_CHOICE);
    var isAdsAccepted = false;
    var isAnalyticsAccepted = false;

    if(isConsentOptin){
      console.log('Consent given before');
      isAdsAccepted = !getCookie(COOKIE_ADS_ENABLE);
      isAnalyticsAccepted = !getCookie(COOKIE_ANALYTICS_ENABLE);
      // console.log(' Already')
      if ( window.GDPRCallback ) {
        window.GDPRCallback(isAdsAccepted,isAnalyticsAccepted);
      }      
    } else {
      window.isShowingGDPR = true;
    }

    // Run the tracker for first time
    trackerInit(isAdsAccepted,isAnalyticsAccepted);
      
    window.addEventListener("message", (event) => {
      // console.log(event.data);
      // Ok was clicked
      if (typeof event.data === 'string' || event.data instanceof String) {
        if(event.data == "PRIVACY_POLICY_ACCEPTED") {
          var curIsAnalyticsAccepted = isAnalyticsAccepted;
          var curIsAdsAccepted = isAdsAccepted;
          isAdsAccepted = !getCookie(COOKIE_ADS_ENABLE);
          isAnalyticsAccepted = !getCookie(COOKIE_ANALYTICS_ENABLE);
        
          // Prevent the tracker initialisation to one call
          if(curIsAdsAccepted != isAdsAccepted || curIsAnalyticsAccepted != isAnalyticsAccepted){
            trackerInit(isAdsAccepted,isAnalyticsAccepted);
          }
          window.isShowingGDPR = false;
          if ( window.GDPRCallback ) {
            window.GDPRCallback(isAdsAccepted,isAnalyticsAccepted);
          }
        }
      }
    },false);

    //document.getElementById('privacy-center').addEventListener('click', function(){
  //    adobeAnalytics.initPrivacyCenter(window.wa_data);
//    },false);
}

// adobeAnalytics.initPrivacyCenter(window.wa_data) // Popup choose

// Set Trackers
function trackerInit(adsConsent, analyticsConsent) {
  console.log("Init of Trackers")
  console.log("Ads accepted: ", adsConsent);
  console.log("Analytics accepted :", analyticsConsent);
  if(analyticsConsent){
    // Start Analytics
    window['ga-disable-GA_MEASUREMENT_ID'] = false;
  } else {
    // End analytics
    window['ga-disable-GA_MEASUREMENT_ID'] = true;
  }

  if(adsConsent){
    // Start Ads
  }else{
    // Stop Ads
  }
}

window.showCookiesPop = function(){
      adobeAnalytics.initPrivacyCenter(window.wa_data);
      window.isShowingGDPR = true;
}

window.parseCookies = function() {
  const adsCookie = !getCookie(COOKIE_ADS_ENABLE);
  const analyticsCookie = !getCookie(COOKIE_ANALYTICS_ENABLE);
  return { ads: adsCookie, analytic: analyticsCookie };
}

function getCookie(cname) {
    var name = cname + "=";
    var decodedCookie = decodeURIComponent(document.cookie);
    var ca = decodedCookie.split(';');
    for(var i = 0; i <ca.length; i++) {
      var c = ca[i];
      while (c.charAt(0) == ' ') {
        c = c.substring(1);
      }
      if (c.indexOf(name) == 0) {
        return c.substring(name.length, c.length);
      }
    }
    return false;
  }
