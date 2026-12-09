# TamperMonkey

TamperMonkey scripts for all I-57 Chrome users

| Userscript | Provisioned version |
| --- | --- |
| [ROOF.link - Hard Lock Header Name + Address Title](https://raw.githubusercontent.com/i57daniel/TamperMonkey/main/ROOF.link%20-%20Hard%20Lock%20Header%20Name%20%2B%20Address%20Title.user.js) | 5.1.0 |
| [RoofLink - Disable Search Autofill](https://raw.githubusercontent.com/i57daniel/TamperMonkey/main/RoofLink%20-%20Disable%20Search%20Autofill.user.js) | 1.0.4 (off by default) |
| [RoofLink - Show All Notes Lite](https://raw.githubusercontent.com/i57daniel/TamperMonkey/main/RoofLink%20-%20Show%20All%20Notes%20Lite.user.js) | 1.0.0 |
| [RoofLink Notes - Linkify URLs](https://raw.githubusercontent.com/i57daniel/TamperMonkey/main/RoofLink%20Notes%20-%20Linkify%20URLs.user.js) | 1.2.2 |

The matching `.options.json` and `.storage.json` files are the original exports. Each hosted userscript uses its raw file on `main` for `@updateURL` and `@downloadURL`. The hosted version can be newer than the provisioned version during an update test. [tm.json](https://raw.githubusercontent.com/i57daniel/TamperMonkey/main/tm.json) embeds those same scripts with their exported UUIDs, options and storage.

## Chrome Admin Console

Use a Tampermonkey build with the UUID reuse fix. The vendor documents it in [5.6.6242 Beta](https://www.tampermonkey.net/changelog.php?show=fcmf). Chrome stable 5.5.1 generates new UUIDs during managed import. Pilot the policy with the intended extension build and check that the enabled scripts run, re-provision in place and receive updates before wider rollout.

In **Apps & extensions → Policy for extensions**, select the entry for the intended Tampermonkey build and use the JSON below. This policy provisions regular userscripts and allows Tampermonkey to start if provisioning fails. It schedules update checks every 12 hours, includes disabled scripts in those checks and enables automatic installation. Disable Search Autofill is off by default. See the [official enterprise deployment guide](https://www.tampermonkey.net/documentation.php?q=deploying).

```json
{
  "jsonImport": {
    "Value": [
      {
        "hash": "1:143dd57022a0e19ecec6804c913a9a9c599b9f12b6b8bc4cec7cd50addcc9fbc",
        "url": "https://raw.githubusercontent.com/i57daniel/TamperMonkey/main/tm.json",
        "haltOnError": false,
        "installAsSystemScripts": false
      }
    ]
  }
}
```

## Updating a script

1. Keep the script name, namespace and UUID. Bump `@version` and keep both URL headers pointing at the hosted file.
2. To update the initial deployment snapshot, replace the corresponding `source` in `tm.json` with the Base64-encoded UTF-8 contents of the updated script.
3. Recalculate the policy hash whenever the provisioning data changes and update the policy for the pilot group. Tampermonkey calculates version 1 hashes over the parsed JSON. It hashes each scalar as `typeof:value` using SHA-256, then hashes the concatenated lowercase hex child digests of each array or object. Arrays retain order and object values follow sorted keys. For this bundle all hashed strings are ASCII. Tampermonkey can also report its calculated hash in the provisioning error log.

Existing manually installed copies with different UUIDs can coexist with managed copies. Removing a script from the provisioning manifest does not remove previously deployed copies. Fresh installs receive scripts without imported local-edit flags. Tampermonkey may skip reimporting an existing script at the same version. Autofill is provisioned at 1.0.4 so the policy can apply its disabled state on the existing pilot profile. Its standalone update URL stays at 1.0.3 during this test, so a scheduled update cannot install 1.0.4 before the new policy applies. Use a version above 1.0.4 for the next standalone Autofill release.
