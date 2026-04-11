#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN

@interface QCBridge : NSObject

/**
 * Computes the QC Grade using the C++ core engine.
 * @param metersData A serialized string of meters in format "Name,Score,Status;Name,Score,Status"
 * Status: 0=OK, 1=WARN, 2=FAIL
 * @return A serialized string of the summary in format "Grade;Name,Score,Status;..."
 * Grade: 0=A, 1=B, 2=C, 3=D
 */
+ (NSString *)computeGrade:(NSString *)metersData;

@end

NS_ASSUME_NONNULL_END
