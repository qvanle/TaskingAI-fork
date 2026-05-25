const trimSlashes = (path: string) => path.replace(/^\/+|\/+$/g, '');

const pathSegmentsMatch = (pathSegment: string, routeSegment: string) => {
  return routeSegment.startsWith(':') || pathSegment === routeSegment;
};

const isOptionalRouteSegment = (segment: string) => segment.startsWith(':') && segment.endsWith('?');

const findRouteBySegments = (segments: string[], routes: any[]): any => {
  let wildcardRoute = null;

  for (const route of routes) {
    if (route.path === '*') {
      wildcardRoute = route;
      continue;
    }

    const routeSegments = trimSlashes(route.path).split('/').filter(Boolean);

    if (route.path === '' && segments.length === 0) {
      return route;
    }

    const requiredRouteSegmentCount = routeSegments.filter(segment => !isOptionalRouteSegment(segment)).length;

    if (requiredRouteSegmentCount > segments.length || (routeSegments.length < segments.length && !route.children?.length)) {
      continue;
    }

    const matches = routeSegments.every((segment, index) => {
      const pathSegment = segments[index];
      if (!pathSegment && isOptionalRouteSegment(segment)) {
        return true;
      }

      return pathSegmentsMatch(pathSegment, segment);
    });

    if (!matches) {
      continue;
    }

    const remainingSegments = segments.slice(routeSegments.length);
    if (remainingSegments.length === 0) {
      return route;
    }

    if (route.children?.length) {
      const childRoute = findRouteBySegments(remainingSegments, route.children);
      if (childRoute) {
        return childRoute;
      }
    }
  }

  return wildcardRoute;
};

const findRouteByPath = (path:string, routes:any) => {
  return findRouteBySegments(trimSlashes(path).split('/').filter(Boolean), routes);
};
  const getFirstMethodAndEndpoint = (openapiJson:any) => {
    if (!openapiJson || !openapiJson.paths || !openapiJson.servers) {
      return null;
    }
    const baseUrl = openapiJson.servers[0].url; 
    const paths = Object.keys(openapiJson.paths);
  
    if (paths.length === 0) {
      return null;
    }
  
    const firstPath = paths[0]; 
    const methods = openapiJson.paths[firstPath]; 
    const firstMethod = Object.keys(methods)[0]; 
  
    return {
      method: firstMethod.toUpperCase(),
      endpoint: baseUrl + firstPath
    };
  }
  const formatTimestamp = (timestamp:number) => {
    const date = new Date(timestamp);
    const options: Intl.DateTimeFormatOptions  = { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,month: 'short', day: 'numeric', year: 'numeric' };
    return new Intl.DateTimeFormat('en-US', options).format(date);
  }
  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
  
    const options: any = { month: 'short', day: 'numeric', year: 'numeric' };
    return new Intl.DateTimeFormat('en-US', options).format(date);
  }
  const parseAndRenderText = (text:string) => {
    const linkRegex = /\[.*?\]\((.*?)\)/;
    const match = text.match(linkRegex);
    const apiDocumentationLink = match ? match[1] : null;
    if (apiDocumentationLink) {
      const renderedText = text.replace(linkRegex, (_match, linkText) => (
        `<a  className='href' href="${apiDocumentationLink}" target="_blank" rel="noopener noreferrer">${linkText}</a>`
      ));
      return renderedText;
    } else {
      return text;
    }
  };

  export { findRouteByPath, getFirstMethodAndEndpoint,formatTimestamp,parseAndRenderText,formatTime };
  
