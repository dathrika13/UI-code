// export function getCurrentUrl(pathname: string) {
//   return pathname.split(/[?#]/)[0]
// }

// export function checkIsActive(pathname: string, url: string) {
//   const current = getCurrentUrl(pathname)
//   if (!current || !url) {
//     return false
//   }

//   if (current === url) {
//     return true
//   }

//   if (current.indexOf(url) > -1) {
//     return true
//   }

//   return false
// }

// ----------------------

export function getCurrentUrl(pathname: string) {
  return pathname.split(/[?#]/)[0];
}

export function checkIsActive(pathname: string, url: string) {
  const current = getCurrentUrl(pathname);
  if (!current || !url) {
    return false;
  }
  // Handle more flexible matching for sub-routes
  if (current.startsWith(url)) {
    return true;
  }
  return current === url;
}
