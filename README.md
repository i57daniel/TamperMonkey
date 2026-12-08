# TamperMonkey

TamperMonkey scripts for all I-57 Chrome users

| Userscript | Version |
| --- | --- |
| [ROOF.link - Hard Lock Header Name + Address Title](https://raw.githubusercontent.com/i57daniel/TamperMonkey/main/ROOF.link%20-%20Hard%20Lock%20Header%20Name%20%2B%20Address%20Title.user.js) | 5.1.0 |
| [RoofLink - Disable Search Autofill](https://raw.githubusercontent.com/i57daniel/TamperMonkey/main/RoofLink%20-%20Disable%20Search%20Autofill.user.js) | 1.0.2 (disabled by policy) |
| [RoofLink - Show All Notes Lite](https://raw.githubusercontent.com/i57daniel/TamperMonkey/main/RoofLink%20-%20Show%20All%20Notes%20Lite.user.js) | 1.0.0 |
| [RoofLink Notes - Linkify URLs](https://raw.githubusercontent.com/i57daniel/TamperMonkey/main/RoofLink%20Notes%20-%20Linkify%20URLs.user.js) | 1.2 |

The matching `.options.json` and `.storage.json` files are the original exports. Each hosted userscript adds only `@updateURL` and `@downloadURL`. Both point to its raw file on `main`. [tm.json](https://raw.githubusercontent.com/i57daniel/TamperMonkey/main/tm.json) embeds those same scripts with their exported UUIDs, options and storage.

## Chrome Admin Console

Use a Tampermonkey build with the UUID reuse fix. The vendor documents it in [5.6.6242 Beta](https://www.tampermonkey.net/changelog.php?show=fcmf). Chrome stable 5.5.1 generates new UUIDs during managed import. Pilot the policy with the intended extension build and check that the enabled scripts run, re-provision in place and receive updates before wider rollout.

In **Apps & extensions → Policy for extensions**, select the entry for the intended Tampermonkey build and use the JSON below. This configures managed system scripts and allows Tampermonkey to start if provisioning fails. See the [official enterprise deployment guide](https://www.tampermonkey.net/documentation.php?q=deploying).

```json
{
  "jsonImport": {
    "Value": [
      {
        "hash": "1:e0b4171530e42840641adeb1ce95a63df45fb31e7f3626528fbdbeea9b84c19b",
        "url": "https://raw.githubusercontent.com/i57daniel/TamperMonkey/main/tm.json",
        "haltOnError": false,
        "installAsSystemScripts": true
      }
    ]
  }
}
```

## Updating a script

1. Keep the script name, namespace and UUID. Bump `@version` and keep both URL headers pointing at the hosted file.
2. To update the initial deployment snapshot, replace the corresponding `source` in `tm.json` with the Base64-encoded UTF-8 contents of the updated script.
3. Recalculate the policy hash whenever the provisioning data changes and update the policy for the pilot group. Tampermonkey calculates version 1 hashes over the parsed JSON. It hashes each scalar as `typeof:value` using SHA-256, then hashes the concatenated lowercase hex child digests of each array or object. Arrays retain order and object values follow sorted keys. For this bundle all hashed strings are ASCII. Tampermonkey can also report its calculated hash in the provisioning error log.

Existing manually installed copies with different UUIDs can coexist with managed copies. Removing a script from the provisioning manifest does not remove previously deployed copies. This pilot keeps the Autofill script UUID and sets its `enabled` field to `false`. Its version was increased after Tampermonkey rejected the previous import. Check the enabled switch on an existing profile after applying the updated policy.
