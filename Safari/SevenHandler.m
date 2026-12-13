#import <Cocoa/Cocoa.h>

@interface SevenHandler : NSObject <NSExtensionRequestHandling>
@end

@implementation SevenHandler
- (void)beginRequestWithExtensionContext:(NSExtensionContext *)context {
    // Chat and settings stay in the web extension. No native commands are exposed.
    [context completeRequestReturningItems:@[] completionHandler:nil];
}
@end
