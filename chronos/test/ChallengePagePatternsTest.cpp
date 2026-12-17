/*
 * chronos, the cron-job.org execution daemon
 *
 * Test for the challenge-page body patterns used by HTTPRequest.
 */

#include "BodyPatternMatcher.h"
#include "ChallengePagePatterns.h"

#include <cstring>
#include <iostream>
#include <string>

namespace
{
bool matchesInChunks(const std::string &body, size_t chunkSize)
{
    Chronos::BodyPatternMatcher matcher(Chronos::getChallengePagePatterns());
    for(size_t offset = 0; offset < body.size(); offset += chunkSize)
        matcher.feed(body.data() + offset, std::min(chunkSize, body.size() - offset));
    return matcher.didMatch();
}
}

int main()
{
    // Cloudflare managed challenge page (see #539): <title>Just a moment...</title>
    // plus the _cf_chl_opt challenge options object.
    const std::string cloudflare =
        "<!DOCTYPE html><html><head><title>Just a moment...</title></head>"
        "<body><noscript>Enable JavaScript and cookies to continue</noscript>"
        "<script>window._cf_chl_opt={cvId: '3', cZone: 'example.com'};</script>"
        "</body></html>";

    const std::string otherVendor =
        "<html><head><title>One moment, please...</title></head><body>"
        "<p>Please wait while your request is being verified...</p>"
        "<script>var a0I=a0v;(function(d,Q){</script></body></html>";

    const std::string plain403 =
        "<html><head><title>403 Forbidden</title></head><body>Forbidden</body></html>";

    int failures = 0;

    if(!matchesInChunks(cloudflare, cloudflare.size()))
    {
        std::cerr << "FAIL: Cloudflare challenge page did not match (single chunk)\n";
        ++failures;
    }
    if(!matchesInChunks(cloudflare, 16))
    {
        std::cerr << "FAIL: Cloudflare challenge page did not match (chunked)\n";
        ++failures;
    }
    if(!matchesInChunks(otherVendor, otherVendor.size()))
    {
        std::cerr << "FAIL: existing challenge page pattern no longer matches\n";
        ++failures;
    }
    if(matchesInChunks(plain403, plain403.size()))
    {
        std::cerr << "FAIL: a plain 403 page must not match\n";
        ++failures;
    }

    if(failures != 0)
        return 1;

    std::cout << "challenge page patterns: all checks passed\n";
    return 0;
}
