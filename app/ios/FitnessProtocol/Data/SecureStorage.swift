import Foundation
import CryptoKit

public class SecureStorage {
    public static let shared = SecureStorage()
    
    private let keyChainService = "com.fitnessprotocol.securestorage"
    private let symmetricKeyTag = "com.fitnessprotocol.symmetrickey"
    
    private init() {}
    
    private func getOrGenerateKey() throws -> SymmetricKey {
        let query: [String: Any] = [
            kSecClass as String: kSecClassKey,
            kSecAttrApplicationTag as String: symmetricKeyTag.data(using: .utf8)!,
            kSecReturnData as String: true
        ]
        
        var item: CFTypeRef?
        let status = SecItemCopyMatching(query as CFDictionary, &item)
        
        if status == errSecSuccess, let keyData = item as? Data {
            return SymmetricKey(data: keyData)
        } else {
            let newKey = SymmetricKey(size: .bits256)
            let keyData = newKey.withUnsafeBytes { Data($0) }
            
            let addQuery: [String: Any] = [
                kSecClass as String: kSecClassKey,
                kSecAttrApplicationTag as String: symmetricKeyTag.data(using: .utf8)!,
                kSecValueData as String: keyData,
                kSecAttrAccessible as String: kSecAttrAccessibleWhenUnlockedThisDeviceOnly
            ]
            
            let addStatus = SecItemAdd(addQuery as CFDictionary, nil)
            guard addStatus == errSecSuccess else {
                throw NSError(domain: "SecureStorage", code: Int(addStatus), userInfo: nil)
            }
            return newKey
        }
    }
    
    public func saveData(_ data: Data, forKey key: String) throws {
        let symmetricKey = try getOrGenerateKey()
        let sealedBox = try AES.GCM.seal(data, using: symmetricKey)
        guard let encryptedData = sealedBox.combined else {
            throw NSError(domain: "SecureStorage", code: 2, userInfo: [NSLocalizedDescriptionKey: "Encryption failed"])
        }
        UserDefaults.standard.set(encryptedData, forKey: key)
    }
    
    public func loadData(forKey key: String) throws -> Data? {
        guard let encryptedData = UserDefaults.standard.data(forKey: key) else { return nil }
        let symmetricKey = try getOrGenerateKey()
        let sealedBox = try AES.GCM.SealedBox(combined: encryptedData)
        return try AES.GCM.open(sealedBox, using: symmetricKey)
    }
    
    public func deleteData(forKey key: String) {
        UserDefaults.standard.removeObject(forKey: key)
    }
    
    public func exportAllData() throws -> String {
        // GDPR Export: Combine Profile, Scans, Sessions into a JSON string
        let exportDict: [String: Any] = [
            "profile": "mock_profile_data",
            "scans": "mock_scans_data",
            "sessions": "mock_sessions_data"
        ]
        let data = try JSONSerialization.data(withJSONObject: exportDict, options: .prettyPrinted)
        return String(data: data, encoding: .utf8) ?? "{}"
    }
    
    public func deleteAllData() {
        // GDPR Deletion
        let domain = Bundle.main.bundleIdentifier!
        UserDefaults.standard.removePersistentDomain(forName: domain)
        UserDefaults.standard.synchronize()
        
        let query: [String: Any] = [
            kSecClass as String: kSecClassKey,
            kSecAttrApplicationTag as String: symmetricKeyTag.data(using: .utf8)!
        ]
        SecItemDelete(query as CFDictionary)
    }
}
