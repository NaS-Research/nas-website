import {ACTIVE_COMET_NUCLEUS,ACTIVE_COMET_MODEL_PATH} from './active-comet-delivery.mjs';
import {ATORVASTATIN_TABLET_SHA,ATORVASTATIN_TABLET_BYTES,ATORVASTATIN_TABLET_PATH,ATORVASTATIN_TABLET_KEY} from './atorvastatin-tablet-delivery.mjs';

const entries = [
  {"id":"hydrogen-1","path":"/studio/anatomy/nas/hydrogen-1-4a25a26eb3967604.glb","sha":"4a25a26eb3967604ffbd74fae320657144b7ceb21db22f787bf2f0acc057f730","bytes":3116620,"key":"models/hydrogen-1/4a25a26eb3967604ffbd74fae320657144b7ceb21db22f787bf2f0acc057f730/web.glb","type":"model/gltf-binary"},
  {"id":"hydrogen-2","path":"/studio/anatomy/nas/hydrogen-2-7f2612c5f4afbe0f.glb","sha":"7f2612c5f4afbe0fcaf4d1ea9ce1ce3806181cd002b7cc331fb1671ebba43346","bytes":2901096,"key":"models/hydrogen-2/7f2612c5f4afbe0fcaf4d1ea9ce1ce3806181cd002b7cc331fb1671ebba43346/web.glb","type":"model/gltf-binary"},
  {"id":"hydrogen-3","path":"/studio/anatomy/nas/hydrogen-3-faf810dcc10f755f.glb","sha":"faf810dcc10f755f4be03088c877513c54360b0b9e47552edc60721779cb94c1","bytes":2901640,"key":"models/hydrogen-3/faf810dcc10f755f4be03088c877513c54360b0b9e47552edc60721779cb94c1/web.glb","type":"model/gltf-binary"},
  {"id":"helium-4","path":"/studio/anatomy/nas/helium-4-96e9e8da1d46d926.glb","sha":"96e9e8da1d46d9261ea51f5fcb25706efe6c776d9c6a4cc0d8a323a05de3c0ad","bytes":2442976,"key":"models/helium-4/96e9e8da1d46d9261ea51f5fcb25706efe6c776d9c6a4cc0d8a323a05de3c0ad/web.glb","type":"model/gltf-binary"},
  {"id":"helium-3","path":"/studio/anatomy/nas/helium-3-44c918bec01d0385.glb","sha":"44c918bec01d0385eef3cece51db1794631e45b06ad2ebffe88b7d6d14e0420f","bytes":2443336,"key":"models/helium-3/44c918bec01d0385eef3cece51db1794631e45b06ad2ebffe88b7d6d14e0420f/web.glb","type":"model/gltf-binary"},
  {"id":"lithium-6","path":"/studio/anatomy/nas/lithium-6-ac97386dfea8513b.glb","sha":"ac97386dfea8513b3e2da49d5af6f65e8569fc31f163cbb4d89bf1cd538b5ba0","bytes":3305348,"key":"models/lithium-6/ac97386dfea8513b3e2da49d5af6f65e8569fc31f163cbb4d89bf1cd538b5ba0/web.glb","type":"model/gltf-binary"},
  {"id":"lithium-7","path":"/studio/anatomy/nas/lithium-7-3baaff8c95eea1ba.glb","sha":"3baaff8c95eea1baa9536bd6f59d6068d6f889278e0dc817822fc5b652ee5a0c","bytes":3305004,"key":"models/lithium-7/3baaff8c95eea1baa9536bd6f59d6068d6f889278e0dc817822fc5b652ee5a0c/web.glb","type":"model/gltf-binary"},
  {"id":"beryllium-9","path":"/studio/anatomy/nas/beryllium-9-2d0c57fb02926c04.glb","sha":"2d0c57fb02926c0462a1d6ea80fb89cbc330d15cd72ac5b4ca8efd7d874d1d9e","bytes":3703856,"key":"models/beryllium-9/2d0c57fb02926c0462a1d6ea80fb89cbc330d15cd72ac5b4ca8efd7d874d1d9e/web.glb","type":"model/gltf-binary"},
  {"id":"boron-10","path":"/studio/anatomy/nas/boron-10-c4d4985ba77607ae.glb","sha":"c4d4985ba77607ae85ed719f03406b4fc39341e1fcc0fb8badfc2626da8af73b","bytes":4102476,"key":"models/boron-10/c4d4985ba77607ae85ed719f03406b4fc39341e1fcc0fb8badfc2626da8af73b/web.glb","type":"model/gltf-binary"},
  {"id":"boron-11","path":"/studio/anatomy/nas/boron-11-f00e3b9391106f7f.glb","sha":"f00e3b9391106f7fb9e0c464430c64b818dc0289e7834e8820698f25715efd1e","bytes":4102760,"key":"models/boron-11/f00e3b9391106f7fb9e0c464430c64b818dc0289e7834e8820698f25715efd1e/web.glb","type":"model/gltf-binary"},
  {"id":"carbon-12","path":"/studio/anatomy/nas/carbon-12-18a32836abc34a3d.glb","sha":"18a32836abc34a3d47702e7d91e62fbbd05c891369ce759f1373d51319e0abe0","bytes":4500860,"key":"models/carbon-12/18a32836abc34a3d47702e7d91e62fbbd05c891369ce759f1373d51319e0abe0/web.glb","type":"model/gltf-binary"},
  {"id":"carbon-13","path":"/studio/anatomy/nas/carbon-13-6754a3992cc0623e.glb","sha":"6754a3992cc0623eb91ad9cb5df41b39952b9c12d96fe7ad2abb1adfb6baf691","bytes":4501156,"key":"models/carbon-13/6754a3992cc0623eb91ad9cb5df41b39952b9c12d96fe7ad2abb1adfb6baf691/web.glb","type":"model/gltf-binary"},
  {"id":"nitrogen-14","path":"/studio/anatomy/nas/nitrogen-14-97db97b2b96d8e73.glb","sha":"97db97b2b96d8e73d0b7fb34e8f7cecec97d26100d901bed36ae3e9b3d0a9555","bytes":4899568,"key":"models/nitrogen-14/97db97b2b96d8e73d0b7fb34e8f7cecec97d26100d901bed36ae3e9b3d0a9555/web.glb","type":"model/gltf-binary"},
  {"id":"nitrogen-15","path":"/studio/anatomy/nas/nitrogen-15-8f47982ab0b0e126.glb","sha":"8f47982ab0b0e126c3047ebac7a0f716f228464d482a38fe4bd76581dab6e3e6","bytes":4899836,"key":"models/nitrogen-15/8f47982ab0b0e126c3047ebac7a0f716f228464d482a38fe4bd76581dab6e3e6/web.glb","type":"model/gltf-binary"},
  {"id":"oxygen-16","path":"/studio/anatomy/nas/oxygen-16-30d452d33393aee5.glb","sha":"30d452d33393aee58600e051c065563e36cd4af407032ffc65cd07fbc0a7c02a","bytes":5298116,"key":"models/oxygen-16/30d452d33393aee58600e051c065563e36cd4af407032ffc65cd07fbc0a7c02a/web.glb","type":"model/gltf-binary"},
  {"id":"oxygen-18","path":"/studio/anatomy/nas/oxygen-18-9dd56bdcfcb0990c.glb","sha":"9dd56bdcfcb0990c5a46ab5267b9f8514bf33a61404f90a1acd74f6d7863ba71","bytes":5298644,"key":"models/oxygen-18/9dd56bdcfcb0990c5a46ab5267b9f8514bf33a61404f90a1acd74f6d7863ba71/web.glb","type":"model/gltf-binary"},
  {"id":"oxygen-17","path":"/studio/anatomy/nas/oxygen-17-d60618fc16311e99.glb","sha":"d60618fc16311e99325a8b32dab661b78501b055bd67460bf2a1e3d18722c88b","bytes":5298416,"key":"models/oxygen-17/d60618fc16311e99325a8b32dab661b78501b055bd67460bf2a1e3d18722c88b/web.glb","type":"model/gltf-binary"},
  {"id":"fluorine-19","path":"/studio/anatomy/nas/fluorine-19-77002eeab3e3afe3.glb","sha":"77002eeab3e3afe355cda64f4dccf6b2912cff27f82a7061e915e11cfef5c94f","bytes":5696932,"key":"models/fluorine-19/77002eeab3e3afe355cda64f4dccf6b2912cff27f82a7061e915e11cfef5c94f/web.glb","type":"model/gltf-binary"},
  {"id":"neon-20","path":"/studio/anatomy/nas/neon-20-5f6522232e0a799f.glb","sha":"5f6522232e0a799fbdf9e663be36f2d30fe86e891abeca21a07a15215f33da0c","bytes":6095248,"key":"models/neon-20/5f6522232e0a799fbdf9e663be36f2d30fe86e891abeca21a07a15215f33da0c/web.glb","type":"model/gltf-binary"},
  {"id":"neon-22","path":"/studio/anatomy/nas/neon-22-7c14e829b4a465ba.glb","sha":"7c14e829b4a465bab7a02b529f1bca51130c08980ee66eafdd4404cc37889f53","bytes":6095772,"key":"models/neon-22/7c14e829b4a465bab7a02b529f1bca51130c08980ee66eafdd4404cc37889f53/web.glb","type":"model/gltf-binary"},
  {"id":"neon-21","path":"/studio/anatomy/nas/neon-21-7b0b671df3261a1e.glb","sha":"7b0b671df3261a1e204a9172b70c2746fee20f0d2e233469307c003fd7538640","bytes":6095508,"key":"models/neon-21/7b0b671df3261a1e204a9172b70c2746fee20f0d2e233469307c003fd7538640/web.glb","type":"model/gltf-binary"},
  {"id":"sodium-23","path":"/studio/anatomy/nas/sodium-23-05d69a040da63641.glb","sha":"05d69a040da63641d145853a25f27820e4f442a69a3bd31c2bf13629ec66d322","bytes":6494584,"key":"models/sodium-23/05d69a040da63641d145853a25f27820e4f442a69a3bd31c2bf13629ec66d322/web.glb","type":"model/gltf-binary"},
  {"id":"magnesium-24","path":"/studio/anatomy/nas/magnesium-24-a1fc0bfb30a106ed.glb","sha":"a1fc0bfb30a106edd345faf4623137768e654b9e5b3ee7f59368ef05c7cf098c","bytes":6892924,"key":"models/magnesium-24/a1fc0bfb30a106edd345faf4623137768e654b9e5b3ee7f59368ef05c7cf098c/web.glb","type":"model/gltf-binary"},
  {"id":"magnesium-26","path":"/studio/anatomy/nas/magnesium-26-6032fcae6eb6f59f.glb","sha":"6032fcae6eb6f59ff46121d4f414c74894a44c98c23731a86251329cd4e0da15","bytes":6893444,"key":"models/magnesium-26/6032fcae6eb6f59ff46121d4f414c74894a44c98c23731a86251329cd4e0da15/web.glb","type":"model/gltf-binary"},
  {"id":"magnesium-25","path":"/studio/anatomy/nas/magnesium-25-ce6ae9f27b053f76.glb","sha":"ce6ae9f27b053f761c578d9b85b1ede9684b13aa6cd8d52b2fc0c9fe93d8d4e1","bytes":6893184,"key":"models/magnesium-25/ce6ae9f27b053f761c578d9b85b1ede9684b13aa6cd8d52b2fc0c9fe93d8d4e1/web.glb","type":"model/gltf-binary"},
  {"id":"aluminum-27","path":"/studio/anatomy/nas/aluminum-27-b3d7c766b48db246.glb","sha":"b3d7c766b48db246c40638ebbc1dac6aa598f6f3fb0d74c7c162d97a00c56b9b","bytes":7292012,"key":"models/aluminum-27/b3d7c766b48db246c40638ebbc1dac6aa598f6f3fb0d74c7c162d97a00c56b9b/web.glb","type":"model/gltf-binary"},
  {"id":"silicon-28","path":"/studio/anatomy/nas/silicon-28-c52b0bc002d2d30f.glb","sha":"c52b0bc002d2d30ff52842fc88f4fa079175aee75a6a0db1f89459fea66a8f48","bytes":7690328,"key":"models/silicon-28/c52b0bc002d2d30ff52842fc88f4fa079175aee75a6a0db1f89459fea66a8f48/web.glb","type":"model/gltf-binary"},
  {"id":"silicon-29","path":"/studio/anatomy/nas/silicon-29-2d0615affb5d471c.glb","sha":"2d0615affb5d471c40035dbd1c4ceabf1b50e534ececacdfeaf932ba27f814b6","bytes":7690600,"key":"models/silicon-29/2d0615affb5d471c40035dbd1c4ceabf1b50e534ececacdfeaf932ba27f814b6/web.glb","type":"model/gltf-binary"},
  {"id":"silicon-30","path":"/studio/anatomy/nas/silicon-30-b3beeddbb6b2308e.glb","sha":"b3beeddbb6b2308ecc172ef3a80fb5f25ee81c6395aa295a16a77a09195ed05f","bytes":7690836,"key":"models/silicon-30/b3beeddbb6b2308ecc172ef3a80fb5f25ee81c6395aa295a16a77a09195ed05f/web.glb","type":"model/gltf-binary"},
  {"id":"phosphorus-31","path":"/studio/anatomy/nas/phosphorus-31-c69894b99f4b1c34.glb","sha":"c69894b99f4b1c34de32e88fa69daf7c2ca4d70d5fdbca169ba01d19da4ed95f","bytes":8089148,"key":"models/phosphorus-31/c69894b99f4b1c34de32e88fa69daf7c2ca4d70d5fdbca169ba01d19da4ed95f/web.glb","type":"model/gltf-binary"},
  {"id":"sulfur-32","path":"/studio/anatomy/nas/sulfur-32-22543204aa8b9021.glb","sha":"22543204aa8b9021328e12421e7a56bd9ef19fe0ef441ade9742a74b594f8b11","bytes":8487432,"key":"models/sulfur-32/22543204aa8b9021328e12421e7a56bd9ef19fe0ef441ade9742a74b594f8b11/web.glb","type":"model/gltf-binary"},
  {"id":"sulfur-34","path":"/studio/anatomy/nas/sulfur-34-c0e0212fbbfd919f.glb","sha":"c0e0212fbbfd919fdce55300f8012e975645e8af0960cb584b297f7dc5989caa","bytes":8487992,"key":"models/sulfur-34/c0e0212fbbfd919fdce55300f8012e975645e8af0960cb584b297f7dc5989caa/web.glb","type":"model/gltf-binary"},
  {"id":"sulfur-33","path":"/studio/anatomy/nas/sulfur-33-ac8852ad04d4dea3.glb","sha":"ac8852ad04d4dea3731d5ebad82faa605626fc20d6f72f26eab74f89298c7541","bytes":8487700,"key":"models/sulfur-33/ac8852ad04d4dea3731d5ebad82faa605626fc20d6f72f26eab74f89298c7541/web.glb","type":"model/gltf-binary"},
  {"id":"sulfur-36","path":"/studio/anatomy/nas/sulfur-36-2142dc5026406afb.glb","sha":"2142dc5026406afb6b1ef5018e514a40b7a4c234784f4394f3f6b02939ee7731","bytes":8488516,"key":"models/sulfur-36/2142dc5026406afb6b1ef5018e514a40b7a4c234784f4394f3f6b02939ee7731/web.glb","type":"model/gltf-binary"},
  {"id":"chlorine-35","path":"/studio/anatomy/nas/chlorine-35-1fd852680eadb963.glb","sha":"1fd852680eadb963c0f0fd333e201a18f09a36c18e07ebc0f9f73329b9cb4139","bytes":8886276,"key":"models/chlorine-35/1fd852680eadb963c0f0fd333e201a18f09a36c18e07ebc0f9f73329b9cb4139/web.glb","type":"model/gltf-binary"},
  {"id":"chlorine-37","path":"/studio/anatomy/nas/chlorine-37-9374486061368ea8.glb","sha":"9374486061368ea80b9908e8fab1bc09265f7f27f1de0dab1f3e604e1fcafcab","bytes":8886780,"key":"models/chlorine-37/9374486061368ea80b9908e8fab1bc09265f7f27f1de0dab1f3e604e1fcafcab/web.glb","type":"model/gltf-binary"},
  {"id":"argon-40","path":"/studio/anatomy/nas/argon-40-99e5c8554966daad.glb","sha":"99e5c8554966daad4f49357c02483912c3b3b444a1acf4c9e6df2b24cb56cf78","bytes":9285584,"key":"models/argon-40/99e5c8554966daad4f49357c02483912c3b3b444a1acf4c9e6df2b24cb56cf78/web.glb","type":"model/gltf-binary"},
  {"id":"argon-36","path":"/studio/anatomy/nas/argon-36-f9b74a12cab94f9e.glb","sha":"f9b74a12cab94f9e3b97e04d497eb07dea6b9b99a8b920c3156c5196c29702cb","bytes":9284544,"key":"models/argon-36/f9b74a12cab94f9e3b97e04d497eb07dea6b9b99a8b920c3156c5196c29702cb/web.glb","type":"model/gltf-binary"},
  {"id":"argon-38","path":"/studio/anatomy/nas/argon-38-df169b5a79f3ff29.glb","sha":"df169b5a79f3ff29e3b5a2006c5ab678a67d559dfae8507a0f0281e878ef688e","bytes":9285048,"key":"models/argon-38/df169b5a79f3ff29e3b5a2006c5ab678a67d559dfae8507a0f0281e878ef688e/web.glb","type":"model/gltf-binary"},
  {"id":"potassium-39","path":"/studio/anatomy/nas/potassium-39-062dfc19d76d8023.glb","sha":"062dfc19d76d8023538f4f453ccd97d68c223ecd6303c2a08d27668afd9c9216","bytes":9684192,"key":"models/potassium-39/062dfc19d76d8023538f4f453ccd97d68c223ecd6303c2a08d27668afd9c9216/web.glb","type":"model/gltf-binary"},
  {"id":"potassium-41","path":"/studio/anatomy/nas/potassium-41-ecf9081abc16523a.glb","sha":"ecf9081abc16523a02714335f39927a8bfa2e27837e219b2be03bc0fdd1cdeb3","bytes":9684748,"key":"models/potassium-41/ecf9081abc16523a02714335f39927a8bfa2e27837e219b2be03bc0fdd1cdeb3/web.glb","type":"model/gltf-binary"},
  {"id":"potassium-40","path":"/studio/anatomy/nas/potassium-40-c7491fbcf04bdfeb.glb","sha":"c7491fbcf04bdfeb6b27c1f93ab1252fa07df1816b4bc6d722e8902531907965","bytes":9684492,"key":"models/potassium-40/c7491fbcf04bdfeb6b27c1f93ab1252fa07df1816b4bc6d722e8902531907965/web.glb","type":"model/gltf-binary"},
  {"id":"calcium-40","path":"/studio/anatomy/nas/calcium-40-b89a5256e3de1fe2.glb","sha":"b89a5256e3de1fe2d8eaf4a21148e6e5cc09b4f0b4bd95973abf26bcbd3d181e","bytes":10082516,"key":"models/calcium-40/b89a5256e3de1fe2d8eaf4a21148e6e5cc09b4f0b4bd95973abf26bcbd3d181e/web.glb","type":"model/gltf-binary"},
  {"id":"calcium-44","path":"/studio/anatomy/nas/calcium-44-36d16f3ad517b590.glb","sha":"36d16f3ad517b590844437d8c8f0a28511ba4889b233f759bb76920d7ed4455f","bytes":10083580,"key":"models/calcium-44/36d16f3ad517b590844437d8c8f0a28511ba4889b233f759bb76920d7ed4455f/web.glb","type":"model/gltf-binary"},
  {"id":"calcium-42","path":"/studio/anatomy/nas/calcium-42-d2cb643198ef8f04.glb","sha":"d2cb643198ef8f04f7f3eae975e8b01e0da3d7ed4689fe74c07e2ed64274c865","bytes":10083060,"key":"models/calcium-42/d2cb643198ef8f04f7f3eae975e8b01e0da3d7ed4689fe74c07e2ed64274c865/web.glb","type":"model/gltf-binary"},
  {"id":"calcium-48","path":"/studio/anatomy/nas/calcium-48-fb8143b395adf1d1.glb","sha":"fb8143b395adf1d18276697621e94b4377c3fa470fbe8a15b1df43ebcf4faf8d","bytes":10084672,"key":"models/calcium-48/fb8143b395adf1d18276697621e94b4377c3fa470fbe8a15b1df43ebcf4faf8d/web.glb","type":"model/gltf-binary"},
  {"id":"calcium-43","path":"/studio/anatomy/nas/calcium-43-4627e0ed1f897822.glb","sha":"4627e0ed1f8978223b49dd57dc183772411f407356e3d6fd6f658a327e494dc0","bytes":10083300,"key":"models/calcium-43/4627e0ed1f8978223b49dd57dc183772411f407356e3d6fd6f658a327e494dc0/web.glb","type":"model/gltf-binary"},
  {"id":"calcium-46","path":"/studio/anatomy/nas/calcium-46-6ec173dd5fb72e83.glb","sha":"6ec173dd5fb72e83089044d599c212bbb278588e656f3b57bf9a13319fc8bcdc","bytes":10084132,"key":"models/calcium-46/6ec173dd5fb72e83089044d599c212bbb278588e656f3b57bf9a13319fc8bcdc/web.glb","type":"model/gltf-binary"},
  {"id":"scandium-45","path":"/studio/anatomy/nas/scandium-45-73bd1cc920c67517.glb","sha":"73bd1cc920c67517138cfe7cbecfeb7abac7f983de2423b679a20fcb73dcd641","bytes":10482352,"key":"models/scandium-45/73bd1cc920c67517138cfe7cbecfeb7abac7f983de2423b679a20fcb73dcd641/web.glb","type":"model/gltf-binary"},
  {"id":"titanium-48","path":"/studio/anatomy/nas/titanium-48-f94da2b22ebeb062.glb","sha":"f94da2b22ebeb062c9fe873634459bf9c0aa07fccbeabff2b64b56fbfd1be587","bytes":10881228,"key":"models/titanium-48/f94da2b22ebeb062c9fe873634459bf9c0aa07fccbeabff2b64b56fbfd1be587/web.glb","type":"model/gltf-binary"},
  {"id":"titanium-46","path":"/studio/anatomy/nas/titanium-46-e31bbd2121cf76d5.glb","sha":"e31bbd2121cf76d5ac0c70ee63fec0f3873b7100cdf22508c9a0c1f1b4926255","bytes":10880676,"key":"models/titanium-46/e31bbd2121cf76d5ac0c70ee63fec0f3873b7100cdf22508c9a0c1f1b4926255/web.glb","type":"model/gltf-binary"},
  {"id":"titanium-47","path":"/studio/anatomy/nas/titanium-47-83d58a91192c230b.glb","sha":"83d58a91192c230b2d4a38fb9827bcba7055b588ce1db349e1a9ec20133c2096","bytes":10880956,"key":"models/titanium-47/83d58a91192c230b2d4a38fb9827bcba7055b588ce1db349e1a9ec20133c2096/web.glb","type":"model/gltf-binary"},
  {"id":"titanium-49","path":"/studio/anatomy/nas/titanium-49-eeb98fff1acabb01.glb","sha":"eeb98fff1acabb010b959e93ef24c6df5287a46ea0aa933e5cabe265c4b1bee0","bytes":10881484,"key":"models/titanium-49/eeb98fff1acabb010b959e93ef24c6df5287a46ea0aa933e5cabe265c4b1bee0/web.glb","type":"model/gltf-binary"},
  {"id":"titanium-50","path":"/studio/anatomy/nas/titanium-50-4bd503a729e515f2.glb","sha":"4bd503a729e515f235a5f1af752833d244c855806bb81c42f598c62e68502ff6","bytes":10881756,"key":"models/titanium-50/4bd503a729e515f235a5f1af752833d244c855806bb81c42f598c62e68502ff6/web.glb","type":"model/gltf-binary"},
  {"id":"vanadium-51","path":"/studio/anatomy/nas/vanadium-51-e55cbb4c01fe7b3c.glb","sha":"e55cbb4c01fe7b3c301f4f643b53fa0df9482fae195a550520db588183b0996d","bytes":11280056,"key":"models/vanadium-51/e55cbb4c01fe7b3c301f4f643b53fa0df9482fae195a550520db588183b0996d/web.glb","type":"model/gltf-binary"},
  {"id":"vanadium-50","path":"/studio/anatomy/nas/vanadium-50-27cbea75c1f11346.glb","sha":"27cbea75c1f113464b999b250b57e3cc4045d5419abc01eaa1c58fa964c7a228","bytes":11279776,"key":"models/vanadium-50/27cbea75c1f113464b999b250b57e3cc4045d5419abc01eaa1c58fa964c7a228/web.glb","type":"model/gltf-binary"},
  {"id":"chromium-52","path":"/studio/anatomy/nas/chromium-52-36171769f53aefca.glb","sha":"36171769f53aefca34f3774e28d62612720ec2b6cd397dfbd401a0bc4d7199ff","bytes":11678404,"key":"models/chromium-52/36171769f53aefca34f3774e28d62612720ec2b6cd397dfbd401a0bc4d7199ff/web.glb","type":"model/gltf-binary"},
  {"id":"chromium-53","path":"/studio/anatomy/nas/chromium-53-7a81a94b7acdb472.glb","sha":"7a81a94b7acdb4726538eaf0f31d6e05a3fcc3c20d392164e3f38614dce2a8d1","bytes":11678700,"key":"models/chromium-53/7a81a94b7acdb4726538eaf0f31d6e05a3fcc3c20d392164e3f38614dce2a8d1/web.glb","type":"model/gltf-binary"},
  {"id":"chromium-50","path":"/studio/anatomy/nas/chromium-50-8aa35b6b4722e2cd.glb","sha":"8aa35b6b4722e2cdc88404642f3caeebce768b1c72a7fe94719834ebc647c857","bytes":11677892,"key":"models/chromium-50/8aa35b6b4722e2cdc88404642f3caeebce768b1c72a7fe94719834ebc647c857/web.glb","type":"model/gltf-binary"},
  {"id":"chromium-54","path":"/studio/anatomy/nas/chromium-54-9e4cfcc19ac7a0e8.glb","sha":"9e4cfcc19ac7a0e8ba662b4453b91859e748df3ca2dca7c58f6e9122b2c5e967","bytes":11678992,"key":"models/chromium-54/9e4cfcc19ac7a0e8ba662b4453b91859e748df3ca2dca7c58f6e9122b2c5e967/web.glb","type":"model/gltf-binary"},
  {"id":"manganese-55","path":"/studio/anatomy/nas/manganese-55-e3a92dbfefd64fa6.glb","sha":"e3a92dbfefd64fa667c813f0057274cc8cf42b506bb86ab07a02d1ac3643be0b","bytes":12077236,"key":"models/manganese-55/e3a92dbfefd64fa667c813f0057274cc8cf42b506bb86ab07a02d1ac3643be0b/web.glb","type":"model/gltf-binary"},
  {"id":"iron-56","path":"/studio/anatomy/nas/iron-56-9748ef9cf404fd2a.glb","sha":"9748ef9cf404fd2a14d8e31ea36987cfe15e75e303a38644d8d87f802555a3f6","bytes":12475560,"key":"models/iron-56/9748ef9cf404fd2a14d8e31ea36987cfe15e75e303a38644d8d87f802555a3f6/web.glb","type":"model/gltf-binary"},
  {"id":"iron-54","path":"/studio/anatomy/nas/iron-54-d552e5773eba49ed.glb","sha":"d552e5773eba49ed2e0aa7e7a53154eb25a591c88aa6f4ca3ac822ad7d1f79e9","bytes":12475016,"key":"models/iron-54/d552e5773eba49ed2e0aa7e7a53154eb25a591c88aa6f4ca3ac822ad7d1f79e9/web.glb","type":"model/gltf-binary"},
  {"id":"iron-57","path":"/studio/anatomy/nas/iron-57-e86d85454230839c.glb","sha":"e86d85454230839c32d5b9baf4cc9526987422a9ae00e4e409d28eb25640d36b","bytes":12475828,"key":"models/iron-57/e86d85454230839c32d5b9baf4cc9526987422a9ae00e4e409d28eb25640d36b/web.glb","type":"model/gltf-binary"},
  {"id":"iron-58","path":"/studio/anatomy/nas/iron-58-99157b88b677f751.glb","sha":"99157b88b677f7513336e29241219caed5b6ee617fdeda788c0586dbc95e1725","bytes":12476084,"key":"models/iron-58/99157b88b677f7513336e29241219caed5b6ee617fdeda788c0586dbc95e1725/web.glb","type":"model/gltf-binary"},
  {"id":"cobalt-59","path":"/studio/anatomy/nas/cobalt-59-d8593cf482c08499.glb","sha":"d8593cf482c0849928317e997c7e91af980fb517227488def161e945550c74cc","bytes":12874428,"key":"models/cobalt-59/d8593cf482c0849928317e997c7e91af980fb517227488def161e945550c74cc/web.glb","type":"model/gltf-binary"},
  {"id":"nickel-58","path":"/studio/anatomy/nas/nickel-58-176ad4ab458bacc4.glb","sha":"176ad4ab458bacc4cb333269d3c4bcbb38a4d978d80c4aa938baede98096ba6e","bytes":13272268,"key":"models/nickel-58/176ad4ab458bacc4cb333269d3c4bcbb38a4d978d80c4aa938baede98096ba6e/web.glb","type":"model/gltf-binary"},
  {"id":"nickel-60","path":"/studio/anatomy/nas/nickel-60-449e7d18d130413c.glb","sha":"449e7d18d130413c8617da8041d2dbb4f6878600df9cd3e0356f617f3d21868d","bytes":13272768,"key":"models/nickel-60/449e7d18d130413c8617da8041d2dbb4f6878600df9cd3e0356f617f3d21868d/web.glb","type":"model/gltf-binary"},
  {"id":"nickel-62","path":"/studio/anatomy/nas/nickel-62-7aa8d5fdc85de129.glb","sha":"7aa8d5fdc85de129fe438cec2b82159f1ac0de9553f12a39ea19a19f4950db92","bytes":13273308,"key":"models/nickel-62/7aa8d5fdc85de129fe438cec2b82159f1ac0de9553f12a39ea19a19f4950db92/web.glb","type":"model/gltf-binary"},
  {"id":"nickel-61","path":"/studio/anatomy/nas/nickel-61-3df6270834355e52.glb","sha":"3df6270834355e52a5f1798e24ea874f062ea3f0ccc03279c1ddea14119a40ba","bytes":13273028,"key":"models/nickel-61/3df6270834355e52a5f1798e24ea874f062ea3f0ccc03279c1ddea14119a40ba/web.glb","type":"model/gltf-binary"},
  {"id":"nickel-64","path":"/studio/anatomy/nas/nickel-64-9cf98625efa5c8ca.glb","sha":"9cf98625efa5c8ca90c1913f322166a2951570f929abed97f1987fbefc490ae1","bytes":13273884,"key":"models/nickel-64/9cf98625efa5c8ca90c1913f322166a2951570f929abed97f1987fbefc490ae1/web.glb","type":"model/gltf-binary"},
  {"id":"copper-63","path":"/studio/anatomy/nas/copper-63-4cb9367a9425b012.glb","sha":"4cb9367a9425b0122809d57be4c201a6ca76b849256c3304b069a0b4f1cbb312","bytes":13671608,"key":"models/copper-63/4cb9367a9425b0122809d57be4c201a6ca76b849256c3304b069a0b4f1cbb312/web.glb","type":"model/gltf-binary"},
  {"id":"copper-65","path":"/studio/anatomy/nas/copper-65-9e4bb30c8eef9a1f.glb","sha":"9e4bb30c8eef9a1fdd7b1292a2406b6cbd7f2b0c939aaa4ef178867189e0bdd0","bytes":13672164,"key":"models/copper-65/9e4bb30c8eef9a1fdd7b1292a2406b6cbd7f2b0c939aaa4ef178867189e0bdd0/web.glb","type":"model/gltf-binary"},
  {"id":"zinc-64","path":"/studio/anatomy/nas/zinc-64-7c8606e77d2afe2b.glb","sha":"7c8606e77d2afe2b4451fda86de6697b25490c94fb4e39d7eed67efe633e4e24","bytes":14070128,"key":"models/zinc-64/7c8606e77d2afe2b4451fda86de6697b25490c94fb4e39d7eed67efe633e4e24/web.glb","type":"model/gltf-binary"},
  {"id":"zinc-66","path":"/studio/anatomy/nas/zinc-66-482b335f78db0c4c.glb","sha":"482b335f78db0c4c8ddae5f158745a89ba7f9743602548b9b3e8536ff33fa81c","bytes":14070680,"key":"models/zinc-66/482b335f78db0c4c8ddae5f158745a89ba7f9743602548b9b3e8536ff33fa81c/web.glb","type":"model/gltf-binary"},
  {"id":"zinc-68","path":"/studio/anatomy/nas/zinc-68-a765f80006dd1684.glb","sha":"a765f80006dd16840372812145e8f102da637f44799d6a43574b542ad70819d7","bytes":14071212,"key":"models/zinc-68/a765f80006dd16840372812145e8f102da637f44799d6a43574b542ad70819d7/web.glb","type":"model/gltf-binary"},
  {"id":"zinc-67","path":"/studio/anatomy/nas/zinc-67-b1ae3663f3bc4e99.glb","sha":"b1ae3663f3bc4e990e744be04dbe9c95e1b55c3ecff3b481c1b48ad3531dd79e","bytes":14070952,"key":"models/zinc-67/b1ae3663f3bc4e990e744be04dbe9c95e1b55c3ecff3b481c1b48ad3531dd79e/web.glb","type":"model/gltf-binary"},
  {"id":"zinc-70","path":"/studio/anatomy/nas/zinc-70-dc12ca22278cf7d1.glb","sha":"dc12ca22278cf7d1b946c67acdb632e5583ec6990a96925c1400b81799815417","bytes":14071780,"key":"models/zinc-70/dc12ca22278cf7d1b946c67acdb632e5583ec6990a96925c1400b81799815417/web.glb","type":"model/gltf-binary"},
  {"id":"gallium-69","path":"/studio/anatomy/nas/gallium-69-6a45c0fca6145c60.glb","sha":"6a45c0fca6145c604c195bd92ec37f583fc6a94a9d39dde3c485f6d72220aa2a","bytes":14470124,"key":"models/gallium-69/6a45c0fca6145c604c195bd92ec37f583fc6a94a9d39dde3c485f6d72220aa2a/web.glb","type":"model/gltf-binary"},
  {"id":"gallium-71","path":"/studio/anatomy/nas/gallium-71-07bc7f06765ee90c.glb","sha":"07bc7f06765ee90cf51f7c48b60ac8db1af843e7bc7173652ee40d5328bfa5cd","bytes":14470644,"key":"models/gallium-71/07bc7f06765ee90cf51f7c48b60ac8db1af843e7bc7173652ee40d5328bfa5cd/web.glb","type":"model/gltf-binary"},
  {"id":"germanium-74","path":"/studio/anatomy/nas/germanium-74-1bd53c5cc391b916.glb","sha":"1bd53c5cc391b916382152ec36e68f2391196410f3c53e9f67cc8bff90e228a2","bytes":14869504,"key":"models/germanium-74/1bd53c5cc391b916382152ec36e68f2391196410f3c53e9f67cc8bff90e228a2/web.glb","type":"model/gltf-binary"},
  {"id":"germanium-72","path":"/studio/anatomy/nas/germanium-72-b89416ea4fbb006f.glb","sha":"b89416ea4fbb006f068def4c123308404bdaa11d4b084c9a3f6c75192b1de105","bytes":14868916,"key":"models/germanium-72/b89416ea4fbb006f068def4c123308404bdaa11d4b084c9a3f6c75192b1de105/web.glb","type":"model/gltf-binary"},
  {"id":"germanium-70","path":"/studio/anatomy/nas/germanium-70-8ddc72df85d95dc0.glb","sha":"8ddc72df85d95dc00e14a3caf2cd750e77e25ab61227c66707885c905185fb51","bytes":14868408,"key":"models/germanium-70/8ddc72df85d95dc00e14a3caf2cd750e77e25ab61227c66707885c905185fb51/web.glb","type":"model/gltf-binary"},
  {"id":"germanium-73","path":"/studio/anatomy/nas/germanium-73-4522e39984138072.glb","sha":"4522e39984138072cd321ce30f034bfb0a4f887ae84910af222255e6e5045f94","bytes":14869220,"key":"models/germanium-73/4522e39984138072cd321ce30f034bfb0a4f887ae84910af222255e6e5045f94/web.glb","type":"model/gltf-binary"},
  {"id":"germanium-76","path":"/studio/anatomy/nas/germanium-76-8eb1d26c57df01ae.glb","sha":"8eb1d26c57df01ae0894aa9811a700b7b5041552a8189e7b751fa123029dbd6a","bytes":14870008,"key":"models/germanium-76/8eb1d26c57df01ae0894aa9811a700b7b5041552a8189e7b751fa123029dbd6a/web.glb","type":"model/gltf-binary"},
  {"id":"arsenic-75","path":"/studio/anatomy/nas/arsenic-75-e3df6a50a685edea.glb","sha":"e3df6a50a685edea993a7e2ac267e1eaa54c8a6576cb3cfc1379f3b4fc6082e6","bytes":15267780,"key":"models/arsenic-75/e3df6a50a685edea993a7e2ac267e1eaa54c8a6576cb3cfc1379f3b4fc6082e6/web.glb","type":"model/gltf-binary"},
  {"id":"selenium-80","path":"/studio/anatomy/nas/selenium-80-c857a5abd7fc6f50.glb","sha":"c857a5abd7fc6f500920247aa3290ba5271006a1448666d001cba6fc357f87f2","bytes":15667240,"key":"models/selenium-80/c857a5abd7fc6f500920247aa3290ba5271006a1448666d001cba6fc357f87f2/web.glb","type":"model/gltf-binary"},
  {"id":"selenium-78","path":"/studio/anatomy/nas/selenium-78-e1adca3365110d28.glb","sha":"e1adca3365110d288121db977418024b240ff2fef86415c50a0d631fa06d6225","bytes":15666680,"key":"models/selenium-78/e1adca3365110d288121db977418024b240ff2fef86415c50a0d631fa06d6225/web.glb","type":"model/gltf-binary"},
  {"id":"selenium-76","path":"/studio/anatomy/nas/selenium-76-15f138d755284769.glb","sha":"15f138d7552847692003131f0e067518be9c4df3b5b33a3d60414a9e06878b09","bytes":15666132,"key":"models/selenium-76/15f138d7552847692003131f0e067518be9c4df3b5b33a3d60414a9e06878b09/web.glb","type":"model/gltf-binary"},
  {"id":"selenium-82","path":"/studio/anatomy/nas/selenium-82-d3aea9236b628680.glb","sha":"d3aea9236b628680017f2c56ae45646d8a4f1d5d4f07c3af767486918a453f2f","bytes":15667728,"key":"models/selenium-82/d3aea9236b628680017f2c56ae45646d8a4f1d5d4f07c3af767486918a453f2f/web.glb","type":"model/gltf-binary"},
  {"id":"selenium-77","path":"/studio/anatomy/nas/selenium-77-2208b99e56448b3b.glb","sha":"2208b99e56448b3bf09e66eb3c43b78b067f70cbff15431f61da67babbc561f9","bytes":15666160,"key":"models/selenium-77/2208b99e56448b3bf09e66eb3c43b78b067f70cbff15431f61da67babbc561f9/web.glb","type":"model/gltf-binary"},
  {"id":"selenium-74","path":"/studio/anatomy/nas/selenium-74-88a9e406d4431034.glb","sha":"88a9e406d4431034127460df082b9a68c18e18947ab5d0f99abca65982ef4d9b","bytes":15665388,"key":"models/selenium-74/88a9e406d4431034127460df082b9a68c18e18947ab5d0f99abca65982ef4d9b/web.glb","type":"model/gltf-binary"},
  {"id":"bromine-79","path":"/studio/anatomy/nas/bromine-79-5fcd2fb8face760f.glb","sha":"5fcd2fb8face760f978343d6fd42ac536e481399b0dde8f3673374bd85322e8b","bytes":16064676,"key":"models/bromine-79/5fcd2fb8face760f978343d6fd42ac536e481399b0dde8f3673374bd85322e8b/web.glb","type":"model/gltf-binary"},
  {"id":"bromine-81","path":"/studio/anatomy/nas/bromine-81-28d0ae213ec355f9.glb","sha":"28d0ae213ec355f9b5175f1b8443dbaec9e42f28da270f93af51cfe171e63071","bytes":16065280,"key":"models/bromine-81/28d0ae213ec355f9b5175f1b8443dbaec9e42f28da270f93af51cfe171e63071/web.glb","type":"model/gltf-binary"},
  {"id":"krypton-84","path":"/studio/anatomy/nas/krypton-84-fa44bcf597f2b79d.glb","sha":"fa44bcf597f2b79dc5b502db7975c54a9af780521b6cc6723936f8034ddbd41d","bytes":16464136,"key":"models/krypton-84/fa44bcf597f2b79dc5b502db7975c54a9af780521b6cc6723936f8034ddbd41d/web.glb","type":"model/gltf-binary"},
  {"id":"krypton-86","path":"/studio/anatomy/nas/krypton-86-e6aa3b60e935467f.glb","sha":"e6aa3b60e935467fdff9f57f99a85c4ddd297b1622bdcf452dbf76cd078a9cf4","bytes":16464664,"key":"models/krypton-86/e6aa3b60e935467fdff9f57f99a85c4ddd297b1622bdcf452dbf76cd078a9cf4/web.glb","type":"model/gltf-binary"},
  {"id":"krypton-82","path":"/studio/anatomy/nas/krypton-82-fc41e0ebc855487a.glb","sha":"fc41e0ebc855487a7b63d771994db9dbcf1ee9d5aa175b30940ff565a5598803","bytes":16463584,"key":"models/krypton-82/fc41e0ebc855487a7b63d771994db9dbcf1ee9d5aa175b30940ff565a5598803/web.glb","type":"model/gltf-binary"},
  {"id":"krypton-83","path":"/studio/anatomy/nas/krypton-83-017a5f59b2b2fdae.glb","sha":"017a5f59b2b2fdaec55b70a240787bfe7f5b3ab70fb280ba174492f36f37d0a0","bytes":16463864,"key":"models/krypton-83/017a5f59b2b2fdaec55b70a240787bfe7f5b3ab70fb280ba174492f36f37d0a0/web.glb","type":"model/gltf-binary"},
  {"id":"krypton-80","path":"/studio/anatomy/nas/krypton-80-99fabe0fcbf5c1df.glb","sha":"99fabe0fcbf5c1dfed3dc5f6389148942694c2829cd3858039c9157ea0985cb2","bytes":16463024,"key":"models/krypton-80/99fabe0fcbf5c1dfed3dc5f6389148942694c2829cd3858039c9157ea0985cb2/web.glb","type":"model/gltf-binary"},
  {"id":"krypton-78","path":"/studio/anatomy/nas/krypton-78-e689999bd7a36087.glb","sha":"e689999bd7a36087dc6131dfedd537d6f8f6efe0dbf4c766b4e2ab0b4e7078ba","bytes":16462696,"key":"models/krypton-78/e689999bd7a36087dc6131dfedd537d6f8f6efe0dbf4c766b4e2ab0b4e7078ba/web.glb","type":"model/gltf-binary"},
  {"id":"rubidium-85","path":"/studio/anatomy/nas/rubidium-85-a4cb228a06a6ea08.glb","sha":"a4cb228a06a6ea08e99957cee8764af05cdfdff91dd40ee84d2c979e6150cd8c","bytes":16863252,"key":"models/rubidium-85/a4cb228a06a6ea08e99957cee8764af05cdfdff91dd40ee84d2c979e6150cd8c/web.glb","type":"model/gltf-binary"},
  {"id":"rubidium-87","path":"/studio/anatomy/nas/rubidium-87-8a406fdd533e036e.glb","sha":"8a406fdd533e036ea4899e0171540375f03b7b8a690b2f5347954e5433190bee","bytes":16863744,"key":"models/rubidium-87/8a406fdd533e036ea4899e0171540375f03b7b8a690b2f5347954e5433190bee/web.glb","type":"model/gltf-binary"},
  {"id":"strontium-88","path":"/studio/anatomy/nas/strontium-88-d885b9835e89790a.glb","sha":"d885b9835e89790a23d565bd076a52a0680c3406cc29c766d28d20d2ef5ad763","bytes":17262092,"key":"models/strontium-88/d885b9835e89790a23d565bd076a52a0680c3406cc29c766d28d20d2ef5ad763/web.glb","type":"model/gltf-binary"},
  {"id":"strontium-86","path":"/studio/anatomy/nas/strontium-86-5a054846c61e1207.glb","sha":"5a054846c61e1207210abe851a6008e37255926c4c357241bcbb1cea8c9c889e","bytes":17261524,"key":"models/strontium-86/5a054846c61e1207210abe851a6008e37255926c4c357241bcbb1cea8c9c889e/web.glb","type":"model/gltf-binary"},
  {"id":"strontium-87","path":"/studio/anatomy/nas/strontium-87-8813e4e6cba34163.glb","sha":"8813e4e6cba34163db8045fc227a7a793a7dd4fdc38679e0b4d54ab7a835ba25","bytes":17261820,"key":"models/strontium-87/8813e4e6cba34163db8045fc227a7a793a7dd4fdc38679e0b4d54ab7a835ba25/web.glb","type":"model/gltf-binary"},
  {"id":"strontium-84","path":"/studio/anatomy/nas/strontium-84-5504fbe51476cbdc.glb","sha":"5504fbe51476cbdc81b67d13ddebec53d95341f479ca00e1afdd8077e5bdac5f","bytes":17260976,"key":"models/strontium-84/5504fbe51476cbdc81b67d13ddebec53d95341f479ca00e1afdd8077e5bdac5f/web.glb","type":"model/gltf-binary"},
  {"id":"yttrium-89","path":"/studio/anatomy/nas/yttrium-89-067363a4cd15dabf.glb","sha":"067363a4cd15dabf7bb64297c014deff99a59e785dda172e88d3c2aa1c4ff0c1","bytes":17660828,"key":"models/yttrium-89/067363a4cd15dabf7bb64297c014deff99a59e785dda172e88d3c2aa1c4ff0c1/web.glb","type":"model/gltf-binary"},
  {"id":"zirconium-90","path":"/studio/anatomy/nas/zirconium-90-60bef36ff55eab8a.glb","sha":"60bef36ff55eab8a0a23b4caa9193bf473e23abf2feea40ca75be6b0399d59d7","bytes":18059212,"key":"models/zirconium-90/60bef36ff55eab8a0a23b4caa9193bf473e23abf2feea40ca75be6b0399d59d7/web.glb","type":"model/gltf-binary"},
  {"id":"zirconium-94","path":"/studio/anatomy/nas/zirconium-94-3144952bd66285c8.glb","sha":"3144952bd66285c8f324485820c733298d0776b52784dabfaa7deaf717ae3248","bytes":18060244,"key":"models/zirconium-94/3144952bd66285c8f324485820c733298d0776b52784dabfaa7deaf717ae3248/web.glb","type":"model/gltf-binary"},
  {"id":"zirconium-92","path":"/studio/anatomy/nas/zirconium-92-76308cae118def44.glb","sha":"76308cae118def44052f8a4272ddbdbf90b9446f8ac15185cf31cb72ea0daf43","bytes":18059744,"key":"models/zirconium-92/76308cae118def44052f8a4272ddbdbf90b9446f8ac15185cf31cb72ea0daf43/web.glb","type":"model/gltf-binary"},
  {"id":"zirconium-91","path":"/studio/anatomy/nas/zirconium-91-ccf6178586a2333e.glb","sha":"ccf6178586a2333e8b3842ac67a05c3d0538e1febfc10c17ede091bbfff3280b","bytes":18059468,"key":"models/zirconium-91/ccf6178586a2333e8b3842ac67a05c3d0538e1febfc10c17ede091bbfff3280b/web.glb","type":"model/gltf-binary"},
  {"id":"zirconium-96","path":"/studio/anatomy/nas/zirconium-96-ad0b3ce3ec9691b4.glb","sha":"ad0b3ce3ec9691b473c4b11390cd0b9332b6dc5660de48aa900595516e17c5bb","bytes":18060808,"key":"models/zirconium-96/ad0b3ce3ec9691b473c4b11390cd0b9332b6dc5660de48aa900595516e17c5bb/web.glb","type":"model/gltf-binary"},
  {"id":"niobium-93","path":"/studio/anatomy/nas/niobium-93-59fa3fdf759c6b58.glb","sha":"59fa3fdf759c6b582fa42dd052bf595cea6c7242c8a2d22f0fc221f8cf145509","bytes":18458020,"key":"models/niobium-93/59fa3fdf759c6b582fa42dd052bf595cea6c7242c8a2d22f0fc221f8cf145509/web.glb","type":"model/gltf-binary"},
  {"id":"molybdenum-98","path":"/studio/anatomy/nas/molybdenum-98-4664e1d0a88dde53.glb","sha":"4664e1d0a88dde532a03617d8fbd97c7a18eb449ea79670b4457a75562173613","bytes":18857456,"key":"models/molybdenum-98/4664e1d0a88dde532a03617d8fbd97c7a18eb449ea79670b4457a75562173613/web.glb","type":"model/gltf-binary"},
  {"id":"molybdenum-96","path":"/studio/anatomy/nas/molybdenum-96-4f540fb0f299e31f.glb","sha":"4f540fb0f299e31fb0487b09d7156c5ff142430f3f99418f0ab26107d212649a","bytes":18856908,"key":"models/molybdenum-96/4f540fb0f299e31fb0487b09d7156c5ff142430f3f99418f0ab26107d212649a/web.glb","type":"model/gltf-binary"},
  {"id":"molybdenum-95","path":"/studio/anatomy/nas/molybdenum-95-971e7b78803eb77d.glb","sha":"971e7b78803eb77db265dd58a9310f6a6f05459d5064f2fe235e2288009b55a2","bytes":18856628,"key":"models/molybdenum-95/971e7b78803eb77db265dd58a9310f6a6f05459d5064f2fe235e2288009b55a2/web.glb","type":"model/gltf-binary"},
  {"id":"molybdenum-92","path":"/studio/anatomy/nas/molybdenum-92-0ffa5db40c0cacb6.glb","sha":"0ffa5db40c0cacb6b564c47a3672ece7afd465f60adda41aff60f29c9ddadb5d","bytes":18855836,"key":"models/molybdenum-92/0ffa5db40c0cacb6b564c47a3672ece7afd465f60adda41aff60f29c9ddadb5d/web.glb","type":"model/gltf-binary"},
  {"id":"molybdenum-100","path":"/studio/anatomy/nas/molybdenum-100-81bfb2973f2f739b.glb","sha":"81bfb2973f2f739b7aa70cabc468fa76f1b978769bcff929e32a325cc599de0e","bytes":18857988,"key":"models/molybdenum-100/81bfb2973f2f739b7aa70cabc468fa76f1b978769bcff929e32a325cc599de0e/web.glb","type":"model/gltf-binary"},
  {"id":"molybdenum-97","path":"/studio/anatomy/nas/molybdenum-97-843bfa900cf7c81a.glb","sha":"843bfa900cf7c81a2d4874eb6352552467416e733d9d91ca903504764f0ef4c0","bytes":18857172,"key":"models/molybdenum-97/843bfa900cf7c81a2d4874eb6352552467416e733d9d91ca903504764f0ef4c0/web.glb","type":"model/gltf-binary"},
  {"id":"molybdenum-94","path":"/studio/anatomy/nas/molybdenum-94-fd8fef090341eef1.glb","sha":"fd8fef090341eef16189ab229e064ee78ed51b453a15a9d093a6f7463099107d","bytes":18856396,"key":"models/molybdenum-94/fd8fef090341eef16189ab229e064ee78ed51b453a15a9d093a6f7463099107d/web.glb","type":"model/gltf-binary"},
  {"id":"technetium-97","path":"/studio/anatomy/nas/technetium-97-4557994d998bec2d.glb","sha":"4557994d998bec2d8d1f4e5663d43551be04482b6c21033bb18e248e1c880ee1","bytes":19255140,"key":"models/technetium-97/4557994d998bec2d8d1f4e5663d43551be04482b6c21033bb18e248e1c880ee1/web.glb","type":"model/gltf-binary"},
  {"id":"ruthenium-102","path":"/studio/anatomy/nas/ruthenium-102-99e97c4176ab7baf.glb","sha":"99e97c4176ab7baf33e0e2438f72e199869edda7fbf1b365cfab504af553219d","bytes":19654580,"key":"models/ruthenium-102/99e97c4176ab7baf33e0e2438f72e199869edda7fbf1b365cfab504af553219d/web.glb","type":"model/gltf-binary"},
  {"id":"ruthenium-104","path":"/studio/anatomy/nas/ruthenium-104-183627776aa4329a.glb","sha":"183627776aa4329a18ad4a3744bcb034f4e2fce9d2ffd8555cdda2be6d0df7f3","bytes":19655204,"key":"models/ruthenium-104/183627776aa4329a18ad4a3744bcb034f4e2fce9d2ffd8555cdda2be6d0df7f3/web.glb","type":"model/gltf-binary"},
  {"id":"ruthenium-101","path":"/studio/anatomy/nas/ruthenium-101-346cc71d948e4f20.glb","sha":"346cc71d948e4f2099b9e0d85d96ad4020cf7b27d7fe9c3950ea2cb7c980f2f4","bytes":19654328,"key":"models/ruthenium-101/346cc71d948e4f2099b9e0d85d96ad4020cf7b27d7fe9c3950ea2cb7c980f2f4/web.glb","type":"model/gltf-binary"},
  {"id":"ruthenium-99","path":"/studio/anatomy/nas/ruthenium-99-4923bf5c0f12b9e1.glb","sha":"4923bf5c0f12b9e11fa1536955d5afb39ecb70b38e84d9dbfd4144b07ab801f5","bytes":19653808,"key":"models/ruthenium-99/4923bf5c0f12b9e11fa1536955d5afb39ecb70b38e84d9dbfd4144b07ab801f5/web.glb","type":"model/gltf-binary"},
  {"id":"ruthenium-100","path":"/studio/anatomy/nas/ruthenium-100-fee1bc3d0fd9b795.glb","sha":"fee1bc3d0fd9b795a6f3dbdf7ffe79f0307e8edb6c560457ae68343436dd9175","bytes":19654064,"key":"models/ruthenium-100/fee1bc3d0fd9b795a6f3dbdf7ffe79f0307e8edb6c560457ae68343436dd9175/web.glb","type":"model/gltf-binary"},
  {"id":"ruthenium-96","path":"/studio/anatomy/nas/ruthenium-96-6fcb369a515f5313.glb","sha":"6fcb369a515f531365c9c0880e1f6dc03134fcd55a1e95feb6cbf68311426f66","bytes":19652984,"key":"models/ruthenium-96/6fcb369a515f531365c9c0880e1f6dc03134fcd55a1e95feb6cbf68311426f66/web.glb","type":"model/gltf-binary"},
  {"id":"ruthenium-98","path":"/studio/anatomy/nas/ruthenium-98-ed72f1d05dd1c99a.glb","sha":"ed72f1d05dd1c99a84782d3125020700eda1deaa346bb6ed379e782632b61e2f","bytes":19653516,"key":"models/ruthenium-98/ed72f1d05dd1c99a84782d3125020700eda1deaa346bb6ed379e782632b61e2f/web.glb","type":"model/gltf-binary"},
  {"id":"rhodium-103","path":"/studio/anatomy/nas/rhodium-103-31feb9fcf4d2e939.glb","sha":"31feb9fcf4d2e9390b45b00888ae604cd08dc956ec656cde304ddee20d3d7290","bytes":20053176,"key":"models/rhodium-103/31feb9fcf4d2e9390b45b00888ae604cd08dc956ec656cde304ddee20d3d7290/web.glb","type":"model/gltf-binary"},
  {"id":"palladium-106","path":"/studio/anatomy/nas/palladium-106-8e9fb43b447ad227.glb","sha":"8e9fb43b447ad2277f87a4ab1bcdd0ed0f68434ee0445d62b1ba76568969fd02","bytes":20451444,"key":"models/palladium-106/8e9fb43b447ad2277f87a4ab1bcdd0ed0f68434ee0445d62b1ba76568969fd02/web.glb","type":"model/gltf-binary"},
  {"id":"palladium-108","path":"/studio/anatomy/nas/palladium-108-05f13d967b831869.glb","sha":"05f13d967b83186945194999cbca20919c402f17c3fdcf2f40d35fc9bdb6d797","bytes":20451936,"key":"models/palladium-108/05f13d967b83186945194999cbca20919c402f17c3fdcf2f40d35fc9bdb6d797/web.glb","type":"model/gltf-binary"},
  {"id":"palladium-105","path":"/studio/anatomy/nas/palladium-105-57fd6f703afe0cba.glb","sha":"57fd6f703afe0cba89478c95c1459aa6cd3ee2fb068dc96e3b4f93c78753c0d9","bytes":20451160,"key":"models/palladium-105/57fd6f703afe0cba89478c95c1459aa6cd3ee2fb068dc96e3b4f93c78753c0d9/web.glb","type":"model/gltf-binary"},
  {"id":"palladium-110","path":"/studio/anatomy/nas/palladium-110-83b7087333bcf355.glb","sha":"83b7087333bcf355c3eae276b154907a59ae535fcea39223a90a7727071988cc","bytes":20452452,"key":"models/palladium-110/83b7087333bcf355c3eae276b154907a59ae535fcea39223a90a7727071988cc/web.glb","type":"model/gltf-binary"},
  {"id":"palladium-104","path":"/studio/anatomy/nas/palladium-104-3c4bbf5c1cdf9748.glb","sha":"3c4bbf5c1cdf97484b29f57980a6b21c6fbf76b8e859b7927fa36b914bf07900","bytes":20450896,"key":"models/palladium-104/3c4bbf5c1cdf97484b29f57980a6b21c6fbf76b8e859b7927fa36b914bf07900/web.glb","type":"model/gltf-binary"},
  {"id":"palladium-102","path":"/studio/anatomy/nas/palladium-102-837b5ae172f6bc56.glb","sha":"837b5ae172f6bc56af00610e3cc2eeaf8d1af3de0c1b56b9265f993f0921f2ea","bytes":20450336,"key":"models/palladium-102/837b5ae172f6bc56af00610e3cc2eeaf8d1af3de0c1b56b9265f993f0921f2ea/web.glb","type":"model/gltf-binary"},
  {"id":"silver-107","path":"/studio/anatomy/nas/silver-107-8e6f34f3493f1e8f.glb","sha":"8e6f34f3493f1e8fa0d8defa85296e10ddbae0bbf95be37d135496ae96c93731","bytes":20850404,"key":"models/silver-107/8e6f34f3493f1e8fa0d8defa85296e10ddbae0bbf95be37d135496ae96c93731/web.glb","type":"model/gltf-binary"},
  {"id":"silver-109","path":"/studio/anatomy/nas/silver-109-72fa1caf50494fe7.glb","sha":"72fa1caf50494fe7f68019863fc1ec7ede53f833899fb6775c983e64b848aacd","bytes":20850904,"key":"models/silver-109/72fa1caf50494fe7f68019863fc1ec7ede53f833899fb6775c983e64b848aacd/web.glb","type":"model/gltf-binary"},
  {"id":"cadmium-114","path":"/studio/anatomy/nas/cadmium-114-e63689840a3b51c6.glb","sha":"e63689840a3b51c6dd3a0453830b3753592763230209a43fab6a6625fcf60cb3","bytes":21250292,"key":"models/cadmium-114/e63689840a3b51c6dd3a0453830b3753592763230209a43fab6a6625fcf60cb3/web.glb","type":"model/gltf-binary"},
  {"id":"cadmium-112","path":"/studio/anatomy/nas/cadmium-112-bddda19d43d1613e.glb","sha":"bddda19d43d1613e8bb1cdff2a81ce2fc2cda4cf34013ff922471ceffbb7ff79","bytes":21249760,"key":"models/cadmium-112/bddda19d43d1613e8bb1cdff2a81ce2fc2cda4cf34013ff922471ceffbb7ff79/web.glb","type":"model/gltf-binary"},
  {"id":"cadmium-111","path":"/studio/anatomy/nas/cadmium-111-6bbb864bd632ccba.glb","sha":"6bbb864bd632ccba8c415377c93f2328034858a228631638ba1c2648a2e79dd5","bytes":21249508,"key":"models/cadmium-111/6bbb864bd632ccba8c415377c93f2328034858a228631638ba1c2648a2e79dd5/web.glb","type":"model/gltf-binary"},
  {"id":"pancreatic-acinus-and-duct","path":"/studio/anatomy/nas/pancreatic-acinus-and-duct-ca4d8a4cc6635953.glb","sha":"ca4d8a4cc66359539cc3f01151abc7c3f6892c7becc5cbe00a09c065f8b9c8bd","bytes":5477936,"key":"models/pancreatic-acinus-and-duct/ca4d8a4cc66359539cc3f01151abc7c3f6892c7becc5cbe00a09c065f8b9c8bd/web.glb","type":"model/gltf-binary"},
  {"id":"pancreatic-duct-epithelial-cell","path":"/studio/anatomy/nas/pancreatic-duct-epithelial-cell-8fe4f24244ebf621.glb","sha":"8fe4f24244ebf621ff7d2b030734d427ab8f93604e22832d1629045aba5008cb","bytes":25732332,"key":"models/pancreatic-duct-epithelial-cell/8fe4f24244ebf621ff7d2b030734d427ab8f93604e22832d1629045aba5008cb/web.glb","type":"model/gltf-binary"},
  {"id": "calcium-ion", "path": "/studio/anatomy/nas/calcium-ion-afc6593906fb1798.glb", "sha": "afc6593906fb17988a75a41167441a35666dc4b08ad6752f8f0f985772dc45d6", "bytes": 93368, "key": "models/calcium-ion/afc6593906fb17988a75a41167441a35666dc4b08ad6752f8f0f985772dc45d6/web.glb", "type": "model/gltf-binary"},
  {"id": "human-serum-albumin-1ao6", "path": "/studio/anatomy/nas/human-serum-albumin-1ao6-ad5841c9f40f8afe.glb", "sha": "ad5841c9f40f8afe737f4f6dc80a068d5c05c02305106ff41426c13a654d2cf5", "bytes": 1659352, "key": "models/human-serum-albumin-1ao6/ad5841c9f40f8afe737f4f6dc80a068d5c05c02305106ff41426c13a654d2cf5/web.glb", "type": "model/gltf-binary"},
  {"id": "human-serum-albumin-1ao6", "path": "/studio/anatomy/nas/human-serum-albumin-1ao6-b53c71c548ec25ff.glb", "sha": "b53c71c548ec25ffca76dc90f2fdf520a241e9a5ef8e445568689c5ac28ef984", "bytes": 11764320, "key": "models/human-serum-albumin-1ao6/b53c71c548ec25ffca76dc90f2fdf520a241e9a5ef8e445568689c5ac28ef984/web.glb", "type": "model/gltf-binary"},
  {"id": "human-serum-albumin-1ao6", "path": "/studio/anatomy/nas/human-serum-albumin-1ao6-be53961322c6c44a.glb", "sha": "be53961322c6c44ad4c6a8ad0e096344429e259bd526eda6e58b0d5924242e8e", "bytes": 5039044, "key": "models/human-serum-albumin-1ao6/be53961322c6c44ad4c6a8ad0e096344429e259bd526eda6e58b0d5924242e8e/web.glb", "type": "model/gltf-binary"},
  {"id": "human-serum-albumin-1ao6", "path": "/studio/anatomy/nas/human-serum-albumin-1ao6-e6c2eb149c673438.glb", "sha": "e6c2eb149c673438052a02908614a3f17840780c3bffd500ac500a0956c7aab7", "bytes": 9053892, "key": "models/human-serum-albumin-1ao6/e6c2eb149c673438052a02908614a3f17840780c3bffd500ac500a0956c7aab7/web.glb", "type": "model/gltf-binary"},
  {"id": "klor-con-10-tablet", "sha": "bcb2a3825a144f5ddc36cdf7ec5815053efa3286ff72e28f4575a841efa13e26", "bytes": 5823280, "path": "/studio/anatomy/nas/klor-con-10-tablet-bcb2a3825a144f5d.glb", "key": "models/klor-con-10-tablet/bcb2a3825a144f5ddc36cdf7ec5815053efa3286ff72e28f4575a841efa13e26/web.glb", "type": "model/gltf-binary"},
  {"id": "klor-con-10-bottle", "sha": "4b07148edb8d2a8c37838bccd53163bcd24bed4d57828d2d6acb3c9733df4879", "bytes": 1933864, "path": "/studio/anatomy/nas/klor-con-10-bottle-4b07148edb8d2a8c.glb", "key": "models/klor-con-10-bottle/4b07148edb8d2a8c37838bccd53163bcd24bed4d57828d2d6acb3c9733df4879/web.glb", "type": "model/gltf-binary"},
  {"id": "glut4-7wsm", "path": "/studio/anatomy/nas/glut4-7wsm-3c97910144e8c6d7.glb", "sha": "3c97910144e8c6d7244e0da67f68436176b1a06d7b549aaea2948bdc0d344788", "bytes": 5566784, "key": "models/glut4-7wsm/3c97910144e8c6d7244e0da67f68436176b1a06d7b549aaea2948bdc0d344788/web.glb", "type": "model/gltf-binary"},
  {"id": "glut4-7wsm", "path": "/studio/anatomy/nas/glut4-7wsm-d0663d7773ec28ed.glb", "sha": "d0663d7773ec28edc01f1b6befe3245d1b738db6a753dcfff9bbd41522afc714", "bytes": 379176, "key": "models/glut4-7wsm/d0663d7773ec28edc01f1b6befe3245d1b738db6a753dcfff9bbd41522afc714/web.glb", "type": "model/gltf-binary"},
  {"id": "glut4-7wsm", "path": "/studio/anatomy/nas/glut4-7wsm-cb85a7cc7c9fd0c2.glb", "sha": "cb85a7cc7c9fd0c253a74c385ba927147ec16951609ff7f89ac591524dd1b32f", "bytes": 4339472, "key": "models/glut4-7wsm/cb85a7cc7c9fd0c253a74c385ba927147ec16951609ff7f89ac591524dd1b32f/web.glb", "type": "model/gltf-binary"},
  {"id": "glut4-7wsm", "path": "/studio/anatomy/nas/glut4-7wsm-48fedb162b104ceb.glb", "sha": "48fedb162b104ceba0986aef5cceabaace9b3598514fb93a950d07a5e340abdb", "bytes": 101844, "key": "models/glut4-7wsm/48fedb162b104ceba0986aef5cceabaace9b3598514fb93a950d07a5e340abdb/web.glb", "type": "model/gltf-binary"},
  {"id": "acetylcholinesterase-4ey4", "path": "/studio/anatomy/nas/acetylcholinesterase-4ey4-841481ae53e570d5.glb", "sha": "841481ae53e570d5d3381af38f737f11a786905c29a98909420355b63a5d7b84", "bytes": 13485012, "key": "models/acetylcholinesterase-4ey4/841481ae53e570d5d3381af38f737f11a786905c29a98909420355b63a5d7b84/web.glb", "type": "model/gltf-binary"},
  {"id": "acetylcholinesterase-4ey4", "path": "/studio/anatomy/nas/acetylcholinesterase-4ey4-4d10b4e9e1b00115.glb", "sha": "4d10b4e9e1b001151e38834759da30152312a952dbcee5745cd1c77024f993d2", "bytes": 879444, "key": "models/acetylcholinesterase-4ey4/4d10b4e9e1b001151e38834759da30152312a952dbcee5745cd1c77024f993d2/web.glb", "type": "model/gltf-binary"},
  {"id": "acetylcholinesterase-4ey4", "path": "/studio/anatomy/nas/acetylcholinesterase-4ey4-214950163d8cf440.glb", "sha": "214950163d8cf44075f09bb9948828e5019449c606108256c2320965439f84ef", "bytes": 8469828, "key": "models/acetylcholinesterase-4ey4/214950163d8cf44075f09bb9948828e5019449c606108256c2320965439f84ef/web.glb", "type": "model/gltf-binary"},
  {"id": "acetylcholinesterase-4ey4", "path": "/studio/anatomy/nas/acetylcholinesterase-4ey4-e9220f36b4e24b14.glb", "sha": "e9220f36b4e24b14344cb53406fa3f097be32557b87f56f04a0a1f1c82ab1316", "bytes": 221628, "key": "models/acetylcholinesterase-4ey4/e9220f36b4e24b14344cb53406fa3f097be32557b87f56f04a0a1f1c82ab1316/web.glb", "type": "model/gltf-binary"},
  {"id": "insulin-receptor-6pxv", "path": "/studio/anatomy/nas/insulin-receptor-6pxv-dfb69c9c2014750d.glb", "sha": "dfb69c9c2014750d0a05ad7fa0895026c3de5f37769765220db01cf6a6f60fc7", "bytes": 12791656, "key": "models/insulin-receptor-6pxv/dfb69c9c2014750d0a05ad7fa0895026c3de5f37769765220db01cf6a6f60fc7/web.glb", "type": "model/gltf-binary"},
  {"id": "insulin-receptor-6pxv", "path": "/studio/anatomy/nas/insulin-receptor-6pxv-31de8bd42c2763c2.glb", "sha": "31de8bd42c2763c2a4e73b5f77a5e892c0187483652bf133804dbc1bf4bee6b8", "bytes": 1301496, "key": "models/insulin-receptor-6pxv/31de8bd42c2763c2a4e73b5f77a5e892c0187483652bf133804dbc1bf4bee6b8/web.glb", "type": "model/gltf-binary"},
  {"id": "insulin-receptor-6pxv", "path": "/studio/anatomy/nas/insulin-receptor-6pxv-646fdb062eafe6cc.glb", "sha": "646fdb062eafe6ccad1a0bce147c9fd81dda75c3bbf9284cc09d00cf67131442", "bytes": 19281048, "key": "models/insulin-receptor-6pxv/646fdb062eafe6ccad1a0bce147c9fd81dda75c3bbf9284cc09d00cf67131442/web.glb", "type": "model/gltf-binary"},
  {"id": "insulin-receptor-6pxv", "path": "/studio/anatomy/nas/insulin-receptor-6pxv-fe07a52e42b2b961.glb", "sha": "fe07a52e42b2b96124db2b6a29c5455d32649a938a7183690bd12bd4a70406d5", "bytes": 375632, "key": "models/insulin-receptor-6pxv/fe07a52e42b2b96124db2b6a29c5455d32649a938a7183690bd12bd4a70406d5/web.glb", "type": "model/gltf-binary"},
  {"id": "insulin-4f1g", "path": "/studio/anatomy/nas/insulin-4f1g-596f09c0bcc68557.glb", "sha": "596f09c0bcc68557a5299d7f7867faaeac85f9111456819c4b41aab0bd66b142", "bytes": 21322944, "key": "models/insulin-4f1g/596f09c0bcc68557a5299d7f7867faaeac85f9111456819c4b41aab0bd66b142/web.glb", "type": "model/gltf-binary"},
  {"id": "small-spotted-catshark", "path": "/studio/anatomy/nas/small-spotted-catshark-61743924f55ab618.glb", "sha": "61743924f55ab618061c70a462492d27dee82edd4738effd22ecb6394c9af72f", "bytes": 4476476, "key": "models/small-spotted-catshark/61743924f55ab618061c70a462492d27dee82edd4738effd22ecb6394c9af72f/web.glb", "type": "model/gltf-binary"},
  {"id": "ldlr-docking", "path": "/studio/anatomy/nas/ldlr-docking-eabc3f677eaba5d8.glb", "sha": "eabc3f677eaba5d884727bbed3ac9fd8bb444e58acca1d84aa8b4fa138a8e9e5", "bytes": 6554012, "key": "models/ldlr-docking/eabc3f677eaba5d884727bbed3ac9fd8bb444e58acca1d84aa8b4fa138a8e9e5/web.glb", "type": "model/gltf-binary"},
  {"id": "apob-100", "path": "/studio/anatomy/nas/apob-100-a03a4e9c293e34e0.glb", "sha": "a03a4e9c293e34e0b57892e89a0341d2220055ede7c8e8c6b0b3403a09730eee", "bytes": 5710668, "key": "models/apob-100/a03a4e9c293e34e0b57892e89a0341d2220055ede7c8e8c6b0b3403a09730eee/web.glb", "type": "model/gltf-binary"},
  {"id":"lipoprotein-cutaway","path":"/studio/anatomy/nas/lipoprotein-cutaway-13565b9f4a1099d7.glb","sha":"13565b9f4a1099d7cec512ba9a2c3efd296f6f86dd97a13bf978db897807c14e","bytes":2986248,"key":"models/lipoprotein-cutaway/13565b9f4a1099d7cec512ba9a2c3efd296f6f86dd97a13bf978db897807c14e/web.glb","type":"model/gltf-binary"},
  {"id":"hand-and-forearm","path":"/studio/anatomy/nas/hand-and-forearm-d5b14c7c6de77d60.glb","sha":"d5b14c7c6de77d60f98d95fe175d504e2c133e4ee5ab75486db07ae0f9651492","bytes":18213016,"key":"models/hand-and-forearm/d5b14c7c6de77d60f98d95fe175d504e2c133e4ee5ab75486db07ae0f9651492/web.glb","type":"model/gltf-binary"},
  {id:'active-comet',path:ACTIVE_COMET_MODEL_PATH,...ACTIVE_COMET_NUCLEUS},
 {id:'atorvastatin-tablet',path:ATORVASTATIN_TABLET_PATH,sha:ATORVASTATIN_TABLET_SHA,bytes:ATORVASTATIN_TABLET_BYTES,key:ATORVASTATIN_TABLET_KEY,type:'model/gltf-binary'},
  {"id": "triton", "path": "/studio/anatomy/nas/triton-12c68e5e25d49982.glb", "sha": "12c68e5e25d49982a7b2f0edddabfafef94e2275aa110102b1db45886f2cae51", "bytes": 10721192, "key": "models/triton/12c68e5e25d49982a7b2f0edddabfafef94e2275aa110102b1db45886f2cae51/web.glb"},
  {"id": "enceladus", "path": "/studio/anatomy/nas/enceladus-ad3283c7df8212da.glb", "sha": "ad3283c7df8212da8d8cd4bb2ed45b4a81525c14d252f92fa5b217822c172b0c", "bytes": 21127044, "key": "models/enceladus/ad3283c7df8212da8d8cd4bb2ed45b4a81525c14d252f92fa5b217822c172b0c/web.glb"},
  {"id": "charon", "path": "/studio/anatomy/nas/charon-b6e0c47fd8149eaf.glb", "sha": "b6e0c47fd8149eaf5a4edb27250ec7080190e2336062d2c97cd35ccc87337f67", "bytes": 23682564, "key": "models/charon/b6e0c47fd8149eaf5a4edb27250ec7080190e2336062d2c97cd35ccc87337f67/web.glb"},
  {"id": "callisto", "path": "/studio/anatomy/nas/callisto-09c980be3a6ece03.glb", "sha": "09c980be3a6ece036964decd37127023ffced04daa208894cdf003cdac608442", "bytes": 12678316, "key": "models/callisto/09c980be3a6ece036964decd37127023ffced04daa208894cdf003cdac608442/web.glb"},
  {"id": "titan", "path": "/studio/anatomy/nas/titan-2ac01d9c688bfc46.glb", "sha": "2ac01d9c688bfc462c15ba3c372f4a1153751c99b46fe414f6df8ffe4e15fa49", "bytes": 4132592, "key": "models/titan/2ac01d9c688bfc462c15ba3c372f4a1153751c99b46fe414f6df8ffe4e15fa49/web.glb"},
  {"id": "ganymede", "path": "/studio/anatomy/nas/ganymede-a4b0496fa5785a16.glb", "sha": "a4b0496fa5785a16b0bf0c80f904f1a3e43713562c1f9c055889848a34ca359b", "bytes": 13285672, "key": "models/ganymede/a4b0496fa5785a16b0bf0c80f904f1a3e43713562c1f9c055889848a34ca359b/web.glb"},
  {"id": "neptune", "path": "/studio/anatomy/nas/neptune-4af2f68c85c12b6f.glb", "sha": "4af2f68c85c12b6f0e7f9600288a6f19a1eadc880284b692764dfe283f7a4abe", "bytes": 26864196, "key": "models/neptune/4af2f68c85c12b6f0e7f9600288a6f19a1eadc880284b692764dfe283f7a4abe/web.glb"},
  {"id": "uranus", "path": "/studio/anatomy/nas/uranus-e62470aa4fbb9bd4.glb", "sha": "e62470aa4fbb9bd4fec511dc1f685f7f4cf8773d929d23375f12f81cb3084157", "bytes": 11716380, "key": "models/uranus/e62470aa4fbb9bd4fec511dc1f685f7f4cf8773d929d23375f12f81cb3084157/web.glb"},
  {"id":"sagittarius-a","bytes":17826192,"sha":"598c9041fa4e2a7c79691f9e4a6e31cbad1a5ca1d11f5626339e24cda16d4f70","key":"models/sagittarius-a/598c9041fa4e2a7c79691f9e4a6e31cbad1a5ca1d11f5626339e24cda16d4f70/web.glb","path":"/studio/anatomy/nas/sagittarius-a-598c9041fa4e2a7c.glb","type":"model/gltf-binary"},
  {id:'milky-way',path:'/studio/anatomy/nas/milky-way-be4f766fd7f0aa22.glb',sha:'be4f766fd7f0aa22b11ef52ab5bcc0c635a33de47f8df27d8963adb45d5960d5',bytes:48206684,key:'models/milky-way/be4f766fd7f0aa22b11ef52ab5bcc0c635a33de47f8df27d8963adb45d5960d5/web.glb'},
  {
    "id": "metformin-tablet",
    "path": "/studio/anatomy/nas/metformin-tablet-35216267fa595097.glb",
    "sha": "35216267fa595097fc9cc0e6065a0deb6656f0978b4a71a76f5fc73b2cc8cb38",
    "bytes": 4635244,
    "key": "models/metformin-tablet/35216267fa595097fc9cc0e6065a0deb6656f0978b4a71a76f5fc73b2cc8cb38/web.glb"
  },
  {
    "id": "io",
    "path": "/studio/anatomy/nas/io-60c6a2f8cc46bb4b.glb",
    "sha": "60c6a2f8cc46bb4bf92e456a4c895c8db32d43949175698864c1a60768bffed4",
    "bytes": 5881532,
    "key": "models/io/60c6a2f8cc46bb4bf92e456a4c895c8db32d43949175698864c1a60768bffed4/web.glb"
  },
  {
    "id": "pluto",
    "path": "/studio/anatomy/nas/pluto-83c1f4ff6656eb63.glb",
    "sha": "83c1f4ff6656eb63827bfa3912c1f10893dde12d33e1c55601f2e3b39ae7dfd8",
    "bytes": 4857320,
    "key": "models/pluto/83c1f4ff6656eb63827bfa3912c1f10893dde12d33e1c55601f2e3b39ae7dfd8/web.glb"
  },
  {
    "id": "europa",
    "path": "/studio/anatomy/nas/europa-fdbd6ec65371cc2d6.glb",
    "sha": "fdbd6ec65371cc2d62765321df22e919209ede2e6f7a72681f347d18d1e111d0",
    "bytes": 12274756,
    "key": "models/europa/fdbd6ec65371cc2d62765321df22e919209ede2e6f7a72681f347d18d1e111d0/web.glb"
  },
  {
    "id": "generic-capped-inhaler",
    "path": "/learn/pharmacy/models/albuterol/generic-capped-inhaler-v02-a50ff0b728656853.glb",
    "sha": "a50ff0b728656853057220e416869f9e881e69944c61e6686a06ecc86c1b0cb7",
    "bytes": 4822916,
    "key": "models/generic-capped-inhaler/a50ff0b728656853057220e416869f9e881e69944c61e6686a06ecc86c1b0cb7/web.glb"
  },
  {
    "id": "perrigo-8-5-g-carton",
    "path": "/learn/pharmacy/models/albuterol/perrigo-8-5-g-carton-9ffde19eb5e2e10d.glb",
    "sha": "9ffde19eb5e2e10d9bdec0bc871de78e8abe12a8f8a6500575a64baa9416e433",
    "bytes": 1199284,
    "key": "models/perrigo-8-5-g-carton/9ffde19eb5e2e10d9bdec0bc871de78e8abe12a8f8a6500575a64baa9416e433/web.glb"
  },
  {
    "id": "alveolar-acinus",
    "path": "/studio/anatomy/nas/alveolar-acinus-2818916c7903939b.glb",
    "sha": "2818916c7903939b1217e7e367f2587040b0e78d1cb6e3dd4d3024f20fa02af7",
    "bytes": 5495644,
    "key": "models/alveolar-acinus/2818916c7903939b1217e7e367f2587040b0e78d1cb6e3dd4d3024f20fa02af7/web.glb"
  },
  {
    "id": "beta2-adrenergic-receptor",
    "path": "/studio/anatomy/nas/beta2-adrenergic-receptor-0ed9f3d70f609b88.glb",
    "sha": "0ed9f3d70f609b88e2e14c6176e0ad628f86af4037e1e34941541f51b9beada0",
    "bytes": 3341644,
    "key": "models/beta2-adrenergic-receptor/0ed9f3d70f609b88e2e14c6176e0ad628f86af4037e1e34941541f51b9beada0/web.glb"
  },
  {
    "id": "brain",
    "path": "/studio/anatomy/atelier/brain.glb",
    "sha": "2cd5e7178f1e5de707bb97c2c06f6c34fb5aaad28132445c0afcb4f0fd67c811",
    "bytes": 2570592,
    "key": "models/brain/2cd5e7178f1e5de707bb97c2c06f6c34fb5aaad28132445c0afcb4f0fd67c811/web.glb"
  },
  {
    "id": "bronchial-tree",
    "path": "/studio/anatomy/nas/bronchial-tree-2fda8948e0dd8d40.glb",
    "sha": "2fda8948e0dd8d405ff5a9017715f82ea093c5d316d142df870fd9892eab1917",
    "bytes": 5863604,
    "key": "models/bronchial-tree/2fda8948e0dd8d405ff5a9017715f82ea093c5d316d142df870fd9892eab1917/web.glb"
  },
  {
    "id": "eosinophil",
    "path": "/studio/anatomy/nas/eosinophil-a1358556326af3d1.glb",
    "sha": "a1358556326af3d1c6980eb130543025cbe7afa562dc520b3e86824d9948dab4",
    "bytes": 3810768,
    "key": "models/eosinophil/a1358556326af3d1c6980eb130543025cbe7afa562dc520b3e86824d9948dab4/web.glb"
  },
  {
    "id": "eyeball",
    "path": "/studio/anatomy/atelier/eyeball.glb",
    "sha": "584337a2efc7d3c03d7326ca930217c4f7e5eca0a32a8cec141c7388ecc8a1c7",
    "bytes": 2203616,
    "key": "models/eyeball/584337a2efc7d3c03d7326ca930217c4f7e5eca0a32a8cec141c7388ecc8a1c7/web.glb"
  },
  {
    "id": "heart",
    "path": "/studio/anatomy/atelier/heart.glb",
    "sha": "ef48b43442dbbe2819d6035f8bbf1391d2c3fefbe842863c9c7c1a22cc6cd748",
    "bytes": 3321148,
    "key": "models/heart/ef48b43442dbbe2819d6035f8bbf1391d2c3fefbe842863c9c7c1a22cc6cd748/web.glb"
  },
  {
    "id": "internal-heart-cutaway",
    "path": "/studio/anatomy/nas/internal-heart-cutaway-707c4f6d2ec437da.glb",
    "sha": "707c4f6d2ec437dad61dcf55e5a055c43f9d40e2442f60c145f9e6e548cd9cca",
    "bytes": 5122124,
    "key": "models/internal-heart-cutaway/707c4f6d2ec437dad61dcf55e5a055c43f9d40e2442f60c145f9e6e548cd9cca/web.glb"
  },
  {
    "id": "intestine",
    "path": "/studio/anatomy/atelier/intestine.glb",
    "sha": "d4423ba0c8f08ac7652396e2530482f874e4964a9c3f1b71440f0493048bea26",
    "bytes": 1980780,
    "key": "models/intestine/d4423ba0c8f08ac7652396e2530482f874e4964a9c3f1b71440f0493048bea26/web.glb"
  },
  {
    "id": "kidneys",
    "path": "/studio/anatomy/atelier/kidneys.glb",
    "sha": "e3e0a58372d794d68b181d1d453ff4362da972667c28711e153c5f34064cf165",
    "bytes": 2190764,
    "key": "models/kidneys/e3e0a58372d794d68b181d1d453ff4362da972667c28711e153c5f34064cf165/web.glb"
  },
  {
    "id": "lipid-bilayer",
    "path": "/studio/anatomy/nas/lipid-bilayer-960f15c097f4e49a.glb",
    "sha": "960f15c097f4e49ae87eeb3cccf100c2896aa766d2a2aef2550df33bb16622f6",
    "bytes": 1988028,
    "key": "models/lipid-bilayer/960f15c097f4e49ae87eeb3cccf100c2896aa766d2a2aef2550df33bb16622f6/web.glb"
  },
  {
    "id": "liver",
    "path": "/studio/anatomy/atelier/liver.glb",
    "sha": "e4f11a9c0762eb9dc4309dcd0d5c3e3958ccacab915267da4e7775894b674990",
    "bytes": 2660384,
    "key": "models/liver/e4f11a9c0762eb9dc4309dcd0d5c3e3958ccacab915267da4e7775894b674990/web.glb"
  },
  {
    "id": "lungs",
    "path": "/studio/anatomy/atelier/lungs.glb",
    "sha": "81617c9fc2f2b7bf1e7d874b89614c89b09f2f68318e64997c68c948cfa9abdc",
    "bytes": 4455976,
    "key": "models/lungs/81617c9fc2f2b7bf1e7d874b89614c89b09f2f68318e64997c68c948cfa9abdc/web.glb"
  },
  {
    "id": "lymphocyte",
    "path": "/studio/anatomy/nas/lymphocyte-2a9fd757297fd549.glb",
    "sha": "2a9fd757297fd5495c922c02611ec368f7db5bee7ef968e6351276b29382711c",
    "bytes": 3984808,
    "key": "models/lymphocyte/2a9fd757297fd5495c922c02611ec368f7db5bee7ef968e6351276b29382711c/web.glb"
  },
  {
    "id": "metformin-bottle",
    "path": "/learn/pharmacy/models/metformin/heritage-metformin-bottle-v03-2473dee553ebbfb6.glb",
    "sha": "2473dee553ebbfb6732c7eaeb3f082ad37b791956dcc5163fc23767159095f46",
    "bytes": 1048668,
    "key": "models/metformin-bottle/2473dee553ebbfb6732c7eaeb3f082ad37b791956dcc5163fc23767159095f46/web.glb"
  },
  {
    "id": "octopus-arm-cutaway",
    "path": "/studio/anatomy/nas/octopus-arm-cutaway.glb",
    "sha": "8cc56099057a4df979fafd66e164b1b9b33027039143119aaf1966ccc1f6aa1c",
    "bytes": 4872976,
    "key": "models/octopus-arm-cutaway/8cc56099057a4df979fafd66e164b1b9b33027039143119aaf1966ccc1f6aa1c/web.glb"
  },
  {
    "id": "pancreas",
    "path": "/studio/anatomy/atelier/pancreas.glb",
    "sha": "e5213bf8ed66e8ed4eb2a9d1c7a6922fb926eac85de8c5979e780ca1abcaf1c3",
    "bytes": 4848556,
    "key": "models/pancreas/e5213bf8ed66e8ed4eb2a9d1c7a6922fb926eac85de8c5979e780ca1abcaf1c3/web.glb"
  },
  {
    "id": "parotid-acinus-and-duct-cutaway",
    "path": "/studio/anatomy/nas/parotid-acinus-and-duct-cutaway-74f6e8fb1ceba05f.glb",
    "sha": "74f6e8fb1ceba05f49bfc5aa9a8a60e88ec11d36b76ea7fe4f6682ebafc93fe3",
    "bytes": 3816984,
    "key": "models/parotid-acinus-and-duct-cutaway/74f6e8fb1ceba05f49bfc5aa9a8a60e88ec11d36b76ea7fe4f6682ebafc93fe3/web.glb"
  },
  {
    "id": "platelet-resting",
    "path": "/studio/anatomy/nas/platelet-resting-2cad150ef1d40916.glb",
    "sha": "2cad150ef1d4091624a5e682afe9155b27fdd086ea037fb47079399a1f8b16c5",
    "bytes": 3642004,
    "key": "models/platelet-resting/2cad150ef1d4091624a5e682afe9155b27fdd086ea037fb47079399a1f8b16c5/web.glb"
  },
  {
    "id": "platelet-activated",
    "path": "/studio/anatomy/nas/platelet-activated-85153b6a5f4a6b8c.glb",
    "sha": "85153b6a5f4a6b8c92a8230566d647717496bb9b06c9d786bbeb6a70193f0339",
    "bytes": 3892852,
    "key": "models/platelet-activated/85153b6a5f4a6b8c92a8230566d647717496bb9b06c9d786bbeb6a70193f0339/web.glb"
  },
  {
    "id": "normal-rbc",
    "path": "/studio/anatomy/nas/normal-rbc-6c4568800bda5806.glb",
    "sha": "6c4568800bda58068c3d1f838612d53abadd7916c2bbee5877d1d53e841e55be",
    "bytes": 2551080,
    "key": "models/normal-rbc/6c4568800bda58068c3d1f838612d53abadd7916c2bbee5877d1d53e841e55be/web.glb"
  },
  {
    "id": "skin",
    "path": "/studio/anatomy/atelier/skin.glb",
    "sha": "8183ffe3527b3f071c41c55e41ffaf673df8d02a1405e95e644ac5d89cd6f5f9",
    "bytes": 5789160,
    "key": "models/skin/8183ffe3527b3f071c41c55e41ffaf673df8d02a1405e95e644ac5d89cd6f5f9/web.glb"
  },
  {
    "id": "sun",
    "path": "/studio/anatomy/nas/sun-0431e9cdaf899bf1.glb",
    "sha": "0431e9cdaf899bf103a38d3efb29ea399a857ed5ce2af0160f7eab9a93bfb541",
    "bytes": 7981188,
    "key": "models/sun/0431e9cdaf899bf103a38d3efb29ea399a857ed5ce2af0160f7eab9a93bfb541/web.glb"
  },
  {
    "id": "taste-bud-cutaway",
    "path": "/studio/anatomy/nas/taste-bud-cutaway-917e70edafb88880.glb",
    "sha": "917e70edafb88880f124dcbb5104aae08209ffe73789c1b39913693ed5a1b972",
    "bytes": 2318992,
    "key": "models/taste-bud-cutaway/917e70edafb88880f124dcbb5104aae08209ffe73789c1b39913693ed5a1b972/web.glb"
  },
  {
    "id": "whole-tongue",
    "path": "/studio/anatomy/nas/whole-tongue-5a3db5d54278cabb.glb",
    "sha": "5a3db5d54278cabb1411ba84095dc20ddb51731c89c1510793d95eb8c9fec552",
    "bytes": 2544700,
    "key": "models/whole-tongue/5a3db5d54278cabb1411ba84095dc20ddb51731c89c1510793d95eb8c9fec552/web.glb"
  },
  {
    "id": "human-inner-ear",
    "path": "/studio/anatomy/nas/human-inner-ear-7a97956b4087998d.glb",
    "sha": "7a97956b4087998d09d71a9f905707b1124eb84e73c1930af2728c1c5d3ce7ac",
    "bytes": 5089344,
    "key": "models/human-inner-ear/7a97956b4087998d09d71a9f905707b1124eb84e73c1930af2728c1c5d3ce7ac/web.glb"
  },
  {
    "id": "human-wrist-cutaway",
    "path": "/studio/anatomy/nas/human-wrist-cutaway-b2def34646fa4d3a.glb",
    "sha": "b2def34646fa4d3af6dc9580796c7934a82242c933adf44a972b545228201de8",
    "bytes": 6756124,
    "key": "models/human-wrist-cutaway/b2def34646fa4d3af6dc9580796c7934a82242c933adf44a972b545228201de8/web.glb"
  },
  {
    "id": "blue-dasher",
    "path": "/studio/anatomy/nas/blue-dasher-173ecdb85d335c02.glb",
    "sha": "173ecdb85d335c02df5882d83cef41c84ffda38ebb9729e2dadea4464c82e159",
    "bytes": 9830116,
    "key": "models/blue-dasher/173ecdb85d335c02df5882d83cef41c84ffda38ebb9729e2dadea4464c82e159/web.glb"
  },
  {
    "id": "blue-dasher",
    "path": "/studio/anatomy/nas/blue-dasher-2a07bcb23a53f130.glb",
    "sha": "2a07bcb23a53f1307380b5cc56a8ca3b58f9dc2def1e529a1a4300a25b526353",
    "bytes": 81572728,
    "key": "models/blue-dasher/2a07bcb23a53f1307380b5cc56a8ca3b58f9dc2def1e529a1a4300a25b526353/web.glb"
  },
  {
    "id": "saturn",
    "path": "/studio/anatomy/nas/saturn-79098764d4c9cb71.glb",
    "sha": "79098764d4c9cb717c4f95b269df38ac6621704d1f9d56b9339697a7e10d235f",
    "bytes": 3722572,
    "key": "models/saturn/79098764d4c9cb717c4f95b269df38ac6621704d1f9d56b9339697a7e10d235f/web.glb"
  },
  {
    "id": "moon",
    "path": "/studio/anatomy/nas/moon-4f3ad516a97e2121.glb",
    "sha": "4f3ad516a97e2121133e88dab76ac0a5f88ed4590dd581e423deee1190b1804e",
    "bytes": 9519292,
    "key": "models/moon/4f3ad516a97e2121133e88dab76ac0a5f88ed4590dd581e423deee1190b1804e/web.glb"
  },
  {
    "id": "jupiter",
    "path": "/studio/anatomy/nas/jupiter-221f14094936f903.glb",
    "sha": "221f14094936f90322ebf25cf7dc1548a735c1718da13c084fc87ae0655fbbcf",
    "bytes": 3230968,
    "key": "models/jupiter/221f14094936f90322ebf25cf7dc1548a735c1718da13c084fc87ae0655fbbcf/web.glb"
  },
  {
    "id": "earth",
    "path": "/studio/anatomy/nas/earth-d1e0541535f910b1.glb",
    "sha": "d1e0541535f910b1142e2de4386288f3f5640d4bb4287521e42ec03798d79ca0",
    "bytes": 13313152,
    "key": "models/earth/d1e0541535f910b1142e2de4386288f3f5640d4bb4287521e42ec03798d79ca0/web.glb"
  },
  {
    "id": "mars",
    "path": "/studio/anatomy/nas/mars-37e154b20d44b731.glb",
    "sha": "37e154b20d44b7312109d215645f24c312340d7807e19c6b08de4b933efb4bf9",
    "bytes": 8933984,
    "key": "models/mars/37e154b20d44b7312109d215645f24c312340d7807e19c6b08de4b933efb4bf9/web.glb"
  },
  {
    "id": "bennu",
    "path": "/studio/anatomy/nas/bennu-729956f4890a2d21.glb",
    "sha": "729956f4890a2d21a7b3c7e08b3c400dc03222c0f1b18e12af87818b93faa18e",
    "bytes": 7517904,
    "key": "models/bennu/729956f4890a2d21a7b3c7e08b3c400dc03222c0f1b18e12af87818b93faa18e/web.glb"
  },
  {
    "id": "ceres",
    "path": "/studio/anatomy/nas/ceres-cfffadc0c8947c7b.glb",
    "sha": "cfffadc0c8947c7bcf2905616b20a8e3d812c8121329d132438af20db7f3981e",
    "bytes": 5069084,
    "key": "models/ceres/cfffadc0c8947c7bcf2905616b20a8e3d812c8121329d132438af20db7f3981e/web.glb"
  },
  {
    "id": "mercury",
    "path": "/studio/anatomy/nas/mercury-01b1d3477320ad71.glb",
    "sha": "01b1d3477320ad712429979197838d30cab0e992bb873bf81bae7cc7633c13fe",
    "bytes": 6158408,
    "key": "models/mercury/01b1d3477320ad712429979197838d30cab0e992bb873bf81bae7cc7633c13fe/web.glb"
  },
  {
    "id": "venus",
    "path": "/studio/anatomy/nas/venus-f4f3b38e11b9b73e.glb",
    "sha": "f4f3b38e11b9b73e2a876dd68ca244ff36c14e056e3912c73276793afe74d816",
    "bytes": 2810988,
    "key": "models/venus/f4f3b38e11b9b73e2a876dd68ca244ff36c14e056e3912c73276793afe74d816/web.glb"
  },
  {
    "id": "vesta",
    "path": "/studio/anatomy/nas/vesta-a625041c617bab58.glb",
    "sha": "a625041c617bab580a615060560cd8beac05655cffac2b144d77912c4ea8c8c3",
    "bytes": 5898632,
    "key": "models/vesta/a625041c617bab580a615060560cd8beac05655cffac2b144d77912c4ea8c8c3/web.glb"
  }
];
export const productionAssetCdnEnabled = true;
const cdn = 'https://d2jscton1nmbq9.cloudfront.net';
const loopback = new Set(['127.0.0.1','localhost','[::1]']);
const expectedHosts = new Set(['nasresearch.bio','www.nasresearch.bio']);
const allowed = new Map(entries.map((entry)=>[entry.path, Object.freeze(entry)]));

export function approvedCdnEntry(asset, url, location) {
 const local = loopback.has(location.hostname);
 const enabled = local ? new URLSearchParams(location.search).get('assetDelivery') === 'cdn-rollout'
   : productionAssetCdnEnabled && location.protocol === 'https:' && expectedHosts.has(location.hostname);
 if (!enabled || url.origin !== location.origin || url.search || url.hash
   || asset.deliveryScope !== 'nas-public-website' || asset.deliveryApproved !== true
   || asset.publicationApproved !== true || asset.rights?.publicWebsiteUseAuthorized !== true) return null;
 const entry = allowed.get(url.pathname);
 return entry?.id === asset.id && entry.sha === asset.sourceSHA256
   && Number.isSafeInteger(asset.byteBudget) && entry.bytes <= asset.byteBudget
   && (asset.bytes == null || asset.bytes === entry.bytes) ? entry : null;
}

export function enforceApprovedModelSize(asset, url, location, bytes) {
 const entry=approvedCdnEntry(asset,url,location);
 if (entry && bytes.byteLength !== entry.bytes) throw Error('Model does not match its reviewed byte length.');
}

export async function requestApprovedModel(fetcher, url, {asset, location, signal}) {
 const local = () => fetcher(url.href, {signal, credentials:'same-origin', cache:'no-store'});
 const entry=approvedCdnEntry(asset,url,location);
 if (!entry) return local();
 signal.throwIfAborted();
 const timeout = new AbortController();
 const timer = setTimeout(() => timeout.abort(), 6000);
 let response;
 try {
   response = await fetcher(cdn+'/'+entry.key, {signal:AbortSignal.any([signal,timeout.signal]), credentials:'omit', mode:'cors', redirect:'error', referrerPolicy:'no-referrer'});
 } catch (error) {
   signal.throwIfAborted();
   if (!(error instanceof TypeError) && !timeout.signal.aborted) throw error;
   return local();
 } finally { clearTimeout(timer); }
 if ([404,408,429].includes(response.status) || response.status >= 500) {
   void response.body?.cancel().catch(()=>{});
   return local();
 }
 // Successful bodies are length- and SHA-checked by the calling loaders;
 // length/digest failures must never fall back to an alternate body.
 return response;
}
