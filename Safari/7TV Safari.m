#import <Cocoa/Cocoa.h>
#import <SafariServices/SafariServices.h>

int main(void) {
    @autoreleasepool {
        [NSApplication sharedApplication];
        NSString *extensionID = [NSBundle.mainBundle.bundleIdentifier stringByAppendingString:@".Extension"];
        [SFSafariApplication showPreferencesForExtensionWithIdentifier:extensionID
            completionHandler:^(NSError *error) {
                dispatch_async(dispatch_get_main_queue(), ^{
                    if (error) {
                        NSAlert *alert = [NSAlert alertWithError:error];
                        [alert runModal];
                    }
                    [NSApp terminate:nil];
                });
            }];
        [NSApp run];
    }
    return 0;
}
