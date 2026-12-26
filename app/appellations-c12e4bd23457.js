const APP_REF_RELEVE="27/11/2026",APP_REF_SOURCES=["https://static.data.gouv.fr/resources/referentiel-des-produits-sous-signe-officiel-didentification-de-la-qualite-et-de-lorigine-siqo/20251231-153733/2025-12-31-inao-ref-produit-siqo.csv","https://ec.europa.eu/agriculture/eambrosia/geographical-indications-register/details/EUGI00000001983","https://ec.europa.eu/agriculture/eambrosia/geographical-indications-register/details/EUGI00000001166","https://ec.europa.eu/agriculture/eambrosia/geographical-indications-register/details/EUGI00000001985","https://ec.europa.eu/agriculture/eambrosia/geographical-indications-register/details/EUGI00000002011","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/2983?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5025?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/1823?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/1804?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3750?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4283?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5491?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6162?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5014?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8130?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3981?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4364?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4161?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3182?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5104?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6875?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/2401?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4061?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3301?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4733?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/2939?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5107?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6878?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6163?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4784?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4723?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4722?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4886?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3821?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4382?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3751?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4422?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8002?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4021?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4022?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5101?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4441?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4837?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/2402?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5685?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6907?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4884?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4652?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4839?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8223?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/9022?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3722?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/2721?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4102?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4550?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4849?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3961?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5203?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4343?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3761?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8107?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4762?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6605?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4801?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4932?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8109?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5106?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/18511?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6156?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4809?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6909?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4761?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4103?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5494?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4811?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5926?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6164?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/21268?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5486?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3721?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5463?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4939?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4940?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4942?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4803?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4553?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4830?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/2461?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4122?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3002?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5490?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6167?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/2362?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6168?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/2463?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3581?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3623?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4824?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5006?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6169?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4658?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/20501?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4895?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/2623?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5120?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3565?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3541?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3601?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3642?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5222?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6877?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6171?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5007?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4284?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5063?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4301?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4361?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6255?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/2968?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/2929?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6281?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8104?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5223?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6152?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8106?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4846?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4402?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4461?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6688?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3782?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4928?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5483?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6447?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5982?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6124?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/2561?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6201?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/2938?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5493?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5508?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/2935?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5502?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6284?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6165?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3401?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6481?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4827?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6170?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4123?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4552?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4829?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5516?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/16872?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4581?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6244?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6248?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6259?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4661?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6267?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6602?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3822?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3823?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5519?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/19125?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4828?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5520?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8105?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6286?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5523?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4838?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3241?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4847?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4894?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5526?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5013?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3568?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6288?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6157?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6290?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6293?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/16571?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6273?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6398?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6461?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6426?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6448?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6484?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6301?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3029?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4852?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4184?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4141?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5015?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4666?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4805?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6289?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4887?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5503?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4815?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6522?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4901?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4662?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5018?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6363?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6376?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/2482?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4462?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8176?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4861?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4937?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7905?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4221?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5226?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4481?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4482?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8021?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4502?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4664?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6397?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5009?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6404?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5510?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3382?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3381?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5522?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6482?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5547?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5070?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5542?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4816?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6485?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6486?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5552?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4818?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6881?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6271?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5782?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/10663?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/2483?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8172?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4721?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5932?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/2964?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4551?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4892?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6488?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4888?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6021?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6003?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6291?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6294?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6503?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5322?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5682?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4732?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/2803?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6912?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6528?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5008?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6302?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6443?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4889?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4890?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5562?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5563?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4902?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6504?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5566?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6292?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/15990?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5461?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8129?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3229?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3785?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3624?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3762?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6902?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5026?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3026?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8169?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5484?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5024?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8022?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6689?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4941?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4905?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4850?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3385?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/2962?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6526?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6527?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3783?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6550?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5141?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5090?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5023?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4938?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/2936?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5741?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4403?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4185?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3324?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4503?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4504?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6146?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4341?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3962?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5067?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5143?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4813?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6385?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4544?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3641?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6145?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5110?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4836?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5019?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5077?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6421?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5485?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4826?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8003?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4825?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4660?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6143?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5017?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6141?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5068?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6254?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8020?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4966?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4988?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6905?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3784?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4961?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5862?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6123?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4930?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4962?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3701?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4963?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6121?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4843?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3702?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6004?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6002?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6548?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3321?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3322?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6906?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8001?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4982?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6553?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6867?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6392?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5004?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4981?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4582?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5569?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6394?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6606?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6562?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5071?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/2488?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6545?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4783?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3231?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6908?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/2941?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4904?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5495?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5555?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5683?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/2932?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4744?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3881?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6941?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6965?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6962?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6866?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5183?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5069?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5441?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5442?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6623?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6641?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3121?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8023?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3162?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3283?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8110?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8145?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8146?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6401?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3141?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3862?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4832?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4831?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6583?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4943?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4935?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4936?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4601?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4835?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5061?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3941?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6403?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4833?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3028?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6967?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7007?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8861?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6982?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6321?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6001?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6405?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5686?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5085?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6703?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5443?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5072?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/2582?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4804?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5883?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5088?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/2503?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5073?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5064?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/10627?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5701?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4781?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4806?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5791?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/10623?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5923?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4641?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5109?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7904?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/2662?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4082?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7022?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8168?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5444?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5075?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5301?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8163?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5445?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6160?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6664?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4807?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4921?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4802?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5403?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5224?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5882?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4642?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4649?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/2664?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5091?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/2761?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/10543?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4808?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4810?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8222?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3242?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5093?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8165?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7041?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5076?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4922?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5925?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5094?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5096?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5065?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5351?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4812?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5097?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4814?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5098?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5381?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8171?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5113?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5641?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4924?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8166?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4657?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8221?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5114?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5081?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8141?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/10629?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4663?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8167?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4927?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5781?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8103?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5084?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5115?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5927?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4931?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5349?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/19479?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3261?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5116?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8175?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5086?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5822?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5117?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3824?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8164?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5118?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5933?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6666?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4822?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4743?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8162?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4823?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4621?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5821?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4933?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5119?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5121?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5449?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5450?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6547?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5448?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4684?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/17458?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6829?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7117?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6682?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7643?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6424?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5353?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5681?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7264?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5922?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6968?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6542?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/17459?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6158?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5102?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7655?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5005?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/19472?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7654?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4383?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7642?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7658?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7115?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/10562?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/16117?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/15819?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5929?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7120?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6984?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7121?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7653?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/18068?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7651?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6861?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6249?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/16316?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7268?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7652?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6487?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/2981?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7206?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7657?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6964?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7002?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/2762?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3122?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/16315?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7644?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3901?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3225?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7202?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5961?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6285?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/16308?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7645?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7122?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7647?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6622?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7201?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7301?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7135?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7646?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4841?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5181?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5185?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7656?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7127?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8214?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6910?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5012?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8041?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6870?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6843?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5934?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5462?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7648?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3061?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/19675?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6442?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6702?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/20101?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5943?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7139?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5662?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3384?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7302?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7321?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/20934?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5963?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6149?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7649?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/20120?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/17813?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6601?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6903?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7650?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8583?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6868?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6873?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/16314?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6153?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6155?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/16322?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6981?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3481?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6159?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4885?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6222?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6243?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7143?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7008?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7114?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6221?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6693?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8585?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6824?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5022?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6869?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6582?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8356?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6983?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6245?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6707?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/2931?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6823?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6692?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/10545?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7061?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5105?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8584?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6828?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6242?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8215?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/15164?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/10402?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5342?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8581?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/1361?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/1964?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7113?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8212?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7128?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/18503?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8213?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8582?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4893?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7130?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5142?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7138?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5561?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3742?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5556?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4201?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5482?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/10924?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5565?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5567?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5568?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4262?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4965?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8201?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8181?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8205?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8208?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5184?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5202?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7659?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7660?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5761?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/10925?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5188?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6172?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8207?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5011?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8342?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6341?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6445?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8211?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5560?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4834?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5001?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8206?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/19116?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4926?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/10923?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8210?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5402?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/10926?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/16060?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/16262?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/18221?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/7662?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/6342?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3386?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4643?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/14909?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4645?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4646?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4647?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/15855?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4648?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4650?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4651?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4653?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4654?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4655?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4665?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/16008?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/16010?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/16009?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4656?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/16869?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4681?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4682?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4683?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4685?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/19251?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4687?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4692?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4693?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4686?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4688?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4689?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/8170?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4691?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4694?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4696?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4697?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4698?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4700?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4701?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4702?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4703?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4704?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4706?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4707?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4708?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4705?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4709?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4142?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5504?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4421?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4222?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4143?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/10544?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4644?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4285?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5506?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5512?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/10633?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/17748?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/19841?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5518?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5521?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5528?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/10626?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5530?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/4223?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5531?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5525?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3801?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5621?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/3861?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5622?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/5624?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/18037?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/10628?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/10625?lang=en","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/gi-applications/id/11938?lang=en","https://www.blw.admin.ch/dam/fr/sd-web/bQQd5jj01Ivw/AOC_KUB-AOC_DOC_1er%20janvier%202026.pdf","https://www.ttb.gov/regulated-commodities/beverage-alcohol/wine/established-avas","https://www.wineaustralia.com/labelling/register-of-protected-gis-and-other-terms/geographical-indications"],APP_REF_TXT=`Ahr	allemagne	allemagne	g.U.	AOP	Ahr	ept	bor	1		720
Ahrtaler Landwein	allemagne	allemagne	g.g.A./Landwein	IGP	Ahr	t	bor	1		739
Baden	allemagne	allemagne	g.U.	AOP	Baden	eptv	bor	1		721
Badischer Landwein	allemagne	allemagne	g.g.A./Landwein	IGP	Baden	t	bor	1		740
Bayerischer Bodensee-Landwein	allemagne	allemagne	g.g.A./Landwein	IGP	Württemberg (Bayern)	t	bor	1		741
Brandenburger Landwein	allemagne	allemagne	g.g.A./Landwein	IGP	Brandenburg	t	bor	1		742
Bürgstadter Berg	allemagne	allemagne	g.U.	AOP	Franken	et	bor	1		722
Franken	allemagne	allemagne	g.U.	AOP	Franken	eptv	bor	1		723
Großräschener See	allemagne	allemagne	g.g.A./Landwein	IGP	Brandenburg	et	bor	1		743
Hessische Bergstraße	allemagne	allemagne	g.U.	AOP	Hessische Bergstraße	ept	bor	1		724
Landwein der Mosel	allemagne	allemagne	g.g.A./Landwein	IGP	Mosel	t	bor	1		744
Landwein der Ruwer	allemagne	allemagne	g.g.A./Landwein	IGP	Mosel	t	bor	1		745
Landwein der Saar	allemagne	allemagne	g.g.A./Landwein	IGP	Mosel	t	bor	1		746
Landwein Main	allemagne	allemagne	g.g.A./Landwein	IGP	Franken	t	bor	1		747
Landwein Neckar	allemagne	allemagne	g.g.A./Landwein	IGP	Württemberg	t	bor	1		748
Landwein Oberrhein	allemagne	allemagne	g.g.A./Landwein	IGP	Baden	t	bor	1		749
Landwein Rhein	allemagne	allemagne	g.g.A./Landwein	IGP	Rheinland-Pfalz	t	bor	1		750
Landwein Rhein-Neckar	allemagne	allemagne	g.g.A./Landwein	IGP	Baden-Württemberg	t	bor	1		751
Mecklenburger Landwein	allemagne	allemagne	g.g.A./Landwein	IGP	Mecklenburg-Vorpommern	t	bor	1		752
Mitteldeutscher Landwein	allemagne	allemagne	g.g.A./Landwein	IGP	Saale-Unstrut	t	bor	1		753
Mittelrhein	allemagne	allemagne	g.U.	AOP	Mittelrhein	ept	bor	1		725
Monzinger Niederberg	allemagne	allemagne	g.U.	AOP	Nahe	t	b	1		726
Mosel	allemagne	allemagne	g.U.	AOP	Mosel	ept	bor	1		727
Nahe	allemagne	allemagne	g.U.	AOP	Nahe	ept	bor	1		728
Nahegauer Landwein	allemagne	allemagne	g.g.A./Landwein	IGP	Nahe	t	bor	1		754
Pfalz	allemagne	allemagne	g.U.	AOP	Pfalz	ept	bor	1		729
Pfälzer Landwein	allemagne	allemagne	g.g.A./Landwein	IGP	Pfalz	t	bor	1		755
Regensburger Landwein	allemagne	allemagne	g.g.A./Landwein	IGP	Bayern	t	bor	1		756
Rheinburgen-Landwein	allemagne	allemagne	g.g.A./Landwein	IGP	Mittelrhein	t	bor	1		757
Rheingau	allemagne	allemagne	g.U.	AOP	Rheingau	ept	bor	1		730
Rheingauer Landwein	allemagne	allemagne	g.g.A./Landwein	IGP	Rheingau	t	bor	1		758
Rheinhessen	allemagne	allemagne	g.U.	AOP	Rheinhessen	ept	bor	1		731
Rheinischer Landwein	allemagne	allemagne	g.g.A./Landwein	IGP	Rheinhessen	t	bor	1		759
Saale-Unstrut	allemagne	allemagne	g.U.	AOP	Saale-Unstrut	ept	bor	1		732
Saarländischer Landwein	allemagne	allemagne	g.g.A./Landwein	IGP	Saarland	t	bor	1		760
Sachsen	allemagne	allemagne	g.U.	AOP	Sachsen	eptv	bor	1		733
Schleswig-Holsteinischer Landwein	allemagne	allemagne	g.g.A./Landwein	IGP	Schleswig-Holstein	t	bor	1		761
Schwäbischer Landwein	allemagne	allemagne	g.g.A./Landwein	IGP	Württemberg	t	bor	1		762
Starkenburger Landwein	allemagne	allemagne	g.g.A./Landwein	IGP	Hessische Bergstraße	t	bor	1		763
Sächsischer Landwein	allemagne	allemagne	g.g.A./Landwein	IGP	Sachsen	t	bor	1		764
Taubertäler Landwein	allemagne	allemagne	g.g.A./Landwein	IGP	Baden, Württemberg	t	bor	1		765
Uhlen Blaufüsser Lay / Uhlen Blaufüßer Lay	allemagne	allemagne	g.U.	AOP	Mosel	et	b	1		734
Uhlen Laubach	allemagne	allemagne	g.U.	AOP	Mosel	et	b	1		735
Uhlen Roth Lay	allemagne	allemagne	g.U.	AOP	Mosel	et	b	1		736
Württemberg	allemagne	allemagne	g.U.	AOP	Württemberg	eptv	bor	1		737
Würzburger Stein-Berg	allemagne	allemagne	g.U.	AOP	Franken	t	b	1		738
Alsace / Vin d'Alsace	alsace	france	AOP	AOP	Alsace et Est	dt	bor	1		0
Alsace grand cru Altenberg de Bergbieten	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Altenberg de Bergheim	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Altenberg de Wolxheim	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Brand	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Bruderthal	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Eichberg	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Engelberg	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Florimont	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Frankstein	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Froehn	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Furstentum	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Geisberg	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Gloeckelberg	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Goldert	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Hatschbourg	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Hengst	alsace	france	AOP	AOP	Alsace et Est	dt	br	1		0
Alsace grand cru Kaefferkopf	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Kanzlerberg	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Kastelberg	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Kessler	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Kirchberg de Barr	alsace	france	AOP	AOP	Alsace et Est	dt	br	1		0
Alsace grand cru Kirchberg de Ribeauvillé	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Kitterlé	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Mambourg	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Mandelberg	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Marckrain	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Moenchberg	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Muenchberg	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Ollwiller	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Osterberg	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Pfersigberg	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Pfingstberg	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Praelatenberg	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Rangen	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Rosacker	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Saering	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Schlossberg	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Schoenenbourg	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Sommerberg	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Sonnenglanz	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Spiegel	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Sporen	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Steinert	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Steingrubler	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Steinklotz	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Vorbourg	alsace	france	AOP	AOP	Alsace et Est	dt	br	1		0
Alsace grand cru Wiebelsberg	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Wineck-Schlossberg	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Winzenberg	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Zinnkoepflé	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Alsace grand cru Zotzenberg	alsace	france	AOP	AOP	Alsace et Est	dt	b	1		0
Crémant d'Alsace	alsace	france	AOP	AOP	Alsace et Est	e	bo	1		0
Côtes de Meuse	alsace	france	IGP	IGP	Alsace et Est	t	bor	1		0
Côtes de Toul	alsace	france	AOP	AOP	Alsace et Est	t	bor	1		0
Lorraine	alsace	france	IGP	IGP	Alsace et Est	e	bor	1		0
Moselle	alsace	france	AOP	AOP	Alsace et Est	t	bor	1		0
Adelaide	australie	australie	GI zone	IG	South Australia	*		0		798
Adelaide Hills	australie	australie	GI region	IG	South Australia	*		0		798
Adelaide Plains	australie	australie	GI region	IG	South Australia	*		0		798
Albany	australie	australie	GI subregion	IG	Western Australia	*		0		798
Alpine Valleys	australie	australie	GI region	IG	Victoria	*		0		798
Australia	australie	australie	GI country	IG	Australie	*		0		798
Australian Capital Territory	australie	australie	GI state	IG	Australian Capital Territory	*		0		798
Barossa	australie	australie	GI zone	IG	South Australia	*		0		798
Barossa Valley	australie	australie	GI region	IG	South Australia	*		0		798
Beechworth	australie	australie	GI region	IG	Victoria	*		0		798
Bendigo	australie	australie	GI region	IG	Victoria	*		0		798
Big Rivers	australie	australie	GI zone	IG	New South Wales	*		0		798
Blackwood Valley	australie	australie	GI region	IG	Western Australia	*		0		798
Broke Fordwich	australie	australie	GI subregion	IG	New South Wales	*		0		798
Canberra District	australie	australie	GI region	IG	New South Wales	*		0		798
Central Ranges	australie	australie	GI zone	IG	New South Wales	*		0		798
Central Victoria	australie	australie	GI zone	IG	Victoria	*		0		798
Central Western Australia	australie	australie	GI zone	IG	Western Australia	*		0		798
Clare Valley	australie	australie	GI region	IG	South Australia	*		0		798
Coonawarra	australie	australie	GI region	IG	South Australia	*		0		798
Cowra	australie	australie	GI region	IG	New South Wales	*		0		798
Currency Creek	australie	australie	GI region	IG	South Australia	*		0		798
Denmark	australie	australie	GI subregion	IG	Western Australia	*		0		798
Eastern Plains, Inland and North of Western Australia	australie	australie	GI zone	IG	Western Australia	*		0		798
Eden Valley	australie	australie	GI region	IG	South Australia	*		0		798
Far North	australie	australie	GI zone	IG	South Australia	*		0		798
Fleurieu	australie	australie	GI zone	IG	South Australia	*		0		798
Frankland River	australie	australie	GI subregion	IG	Western Australia	*		0		798
Geelong	australie	australie	GI region	IG	Victoria	*		0		798
Geographe	australie	australie	GI region	IG	Western Australia	*		0		798
Gippsland	australie	australie	GI zone	IG	Victoria	*		0		798
Glenrowan	australie	australie	GI region	IG	Victoria	*		0		798
Goulburn Valley	australie	australie	GI region	IG	Victoria	*		0		798
Grampians	australie	australie	GI region	IG	Victoria	*		0		798
Granite Belt	australie	australie	GI region	IG	Queensland	*		0		798
Great Southern	australie	australie	GI region	IG	Western Australia	*		0		798
Great Western	australie	australie	GI subregion	IG	Victoria	*		0		798
Greater Perth	australie	australie	GI zone	IG	Western Australia	*		0		798
Gundagai	australie	australie	GI region	IG	New South Wales	*		0		798
Hastings River	australie	australie	GI region	IG	New South Wales	*		0		798
Heathcote	australie	australie	GI region	IG	Victoria	*		0		798
Henty	australie	australie	GI region	IG	Victoria	*		0		798
High Eden	australie	australie	GI subregion	IG	South Australia	*		0		798
Hilltops	australie	australie	GI region	IG	New South Wales	*		0		798
Hunter	australie	australie	GI region	IG	New South Wales	*		0		798
Hunter Valley	australie	australie	GI zone	IG	New South Wales	*		0		798
Kangaroo Island	australie	australie	GI region	IG	South Australia	*		0		798
King Valley	australie	australie	GI region	IG	Victoria	*		0		798
Langhorne Creek	australie	australie	GI region	IG	South Australia	*		0		798
Lenswood	australie	australie	GI subregion	IG	South Australia	*		0		798
Limestone Coast	australie	australie	GI zone	IG	South Australia	*		0		798
Lower Murray	australie	australie	GI zone	IG	South Australia	*		0		798
Macedon Ranges	australie	australie	GI region	IG	Victoria	*		0		798
Manjimup	australie	australie	GI region	IG	Western Australia	*		0		798
Margaret River	australie	australie	GI region	IG	Western Australia	*		0		798
McLaren Vale	australie	australie	GI region	IG	South Australia	*		0		798
Mornington Peninsula	australie	australie	GI region	IG	Victoria	*		0		798
Mount Barker	australie	australie	GI subregion	IG	Western Australia	*		0		798
Mount Benson	australie	australie	GI region	IG	South Australia	*		0		798
Mount Gambier	australie	australie	GI region	IG	South Australia	*		0		798
Mount Lofty Ranges	australie	australie	GI zone	IG	South Australia	*		0		798
Mudgee	australie	australie	GI region	IG	New South Wales	*		0		798
Murray Darling	australie	australie	GI region	IG	New South Wales, Victoria	*		0		798
Nagambie Lakes	australie	australie	GI subregion	IG	Victoria	*		0		798
New England Australia	australie	australie	GI region	IG	New South Wales	*		0		798
New South Wales	australie	australie	GI state	IG	New South Wales	*		0		798
North East Victoria	australie	australie	GI zone	IG	Victoria	*		0		798
North West Victoria	australie	australie	GI zone	IG	Victoria	*		0		798
Northern Rivers	australie	australie	GI zone	IG	New South Wales	*		0		798
Northern Slopes	australie	australie	GI zone	IG	New South Wales	*		0		798
Northern Territory	australie	australie	GI state	IG	Northern Territory	*		0		798
Orange	australie	australie	GI region	IG	New South Wales	*		0		798
Padthaway	australie	australie	GI region	IG	South Australia	*		0		798
Peel	australie	australie	GI region	IG	Western Australia	*		0		798
Pemberton	australie	australie	GI region	IG	Western Australia	*		0		798
Perricoota	australie	australie	GI region	IG	New South Wales	*		0		798
Perth Hills	australie	australie	GI region	IG	Western Australia	*		0		798
Piccadilly Valley	australie	australie	GI subregion	IG	South Australia	*		0		798
Pokolbin	australie	australie	GI subregion	IG	New South Wales	*		0		798
Porongurup	australie	australie	GI subregion	IG	Western Australia	*		0		798
Port Phillip	australie	australie	GI zone	IG	Victoria	*		0		798
Pyrenees	australie	australie	GI region	IG	Victoria	*		0		798
Queensland	australie	australie	GI state	IG	Queensland	*		0		798
Riverina	australie	australie	GI region	IG	New South Wales	*		0		798
Riverland	australie	australie	GI region	IG	South Australia	*		0		798
Robe	australie	australie	GI region	IG	South Australia	*		0		798
Rutherglen	australie	australie	GI region	IG	Victoria	*		0		798
Shoalhaven Coast	australie	australie	GI region	IG	New South Wales	*		0		798
South Australia	australie	australie	GI state	IG	South Australia	*		0		798
South Burnett	australie	australie	GI region	IG	Queensland	*		0		798
South Coast	australie	australie	GI zone	IG	New South Wales	*		0		798
South Eastern Australia	australie	australie	GI zone	IG	New South Wales, Victoria, Tasmania, Queensland (partie), South Australia (partie)	*		0		798
South West Australia	australie	australie	GI zone	IG	Western Australia	*		0		798
Southern Fleurieu	australie	australie	GI region	IG	South Australia	*		0		798
Southern Flinders Ranges	australie	australie	GI region	IG	South Australia	*		0		798
Southern Highlands	australie	australie	GI region	IG	New South Wales	*		0		798
Southern New South Wales	australie	australie	GI zone	IG	New South Wales	*		0		798
Strathbogie Ranges	australie	australie	GI region	IG	Victoria	*		0		798
Sunbury	australie	australie	GI region	IG	Victoria	*		0		798
Swan District	australie	australie	GI region	IG	Western Australia	*		0		798
Swan Hill	australie	australie	GI region	IG	New South Wales, Victoria	*		0		798
Swan Valley	australie	australie	GI subregion	IG	Western Australia	*		0		798
Tasmania	australie	australie	GI state	IG	Tasmania	*		0		798
The Peninsulas	australie	australie	GI zone	IG	South Australia	*		0		798
Tumbarumba	australie	australie	GI region	IG	New South Wales	*		0		798
Upper Goulburn	australie	australie	GI region	IG	Victoria	*		0		798
Upper Hunter Valley	australie	australie	GI subregion	IG	New South Wales	*		0		798
Victoria	australie	australie	GI state	IG	Victoria	*		0		798
West Australian South East Coastal	australie	australie	GI zone	IG	Western Australia	*		0		798
Western Australia	australie	australie	GI state	IG	Western Australia	*		0		798
Western Plains	australie	australie	GI zone	IG	New South Wales	*		0		798
Western Victoria	australie	australie	GI zone	IG	Victoria	*		0		798
Wrattonbully	australie	australie	GI region	IG	South Australia	*		0		798
Yarra Valley	australie	australie	GI region	IG	Victoria	*		0		798
Bergland	autriche	autriche	g.g.A./Landwein	IGP	Oberösterreich, Kärnten, Salzburg, Tirol, Vorarlberg	t		0		793
Burgenland	autriche	autriche	g.U.	AOP	Burgenland	et	br	1		766
Carnuntum	autriche	autriche	DAC	AOP	Niederösterreich	t	br	1		767
Eisenberg	autriche	autriche	DAC	AOP	Burgenland	t	br	0		768
Kamptal	autriche	autriche	DAC	AOP	Niederösterreich	t	b	0		769
Kremstal	autriche	autriche	DAC	AOP	Niederösterreich	t	b	0		770
Kärnten	autriche	autriche	g.U.	AOP	Kärnten	et		0		771
Leithaberg	autriche	autriche	DAC	AOP	Burgenland	t	br	1		772
Mittelburgenland	autriche	autriche	DAC	AOP	Burgenland	t	r	0		773
Neusiedlersee	autriche	autriche	DAC	AOP	Burgenland	dt	r	1		774
Niederösterreich	autriche	autriche	g.U.	AOP	Niederösterreich	et	br	1		775
Oberösterreich	autriche	autriche	g.U.	AOP	Oberösterreich	et		0		776
Rosalia	autriche	autriche	DAC	AOP	Burgenland	t	or	1		777
Ruster Ausbruch	autriche	autriche	DAC	AOP	Burgenland	d	b	1		778
Salzburg	autriche	autriche	g.U.	AOP	Salzburg	et		0		779
Steiermark	autriche	autriche	g.U.	AOP	Steiermark	et	b	1		780
Steirerland	autriche	autriche	g.g.A./Landwein	IGP	Steiermark	t		0		794
Südsteiermark	autriche	autriche	DAC	AOP	Steiermark	t	b	1		781
Thermenregion	autriche	autriche	DAC	AOP	Niederösterreich	t	bor	1		782
Tirol	autriche	autriche	g.U.	AOP	Tirol	et		0		783
Traisental	autriche	autriche	DAC	AOP	Niederösterreich	t	b	0		784
Vorarlberg	autriche	autriche	g.U.	AOP	Vorarlberg	et		0		785
Vulkanland Steiermark	autriche	autriche	DAC	AOP	Steiermark	t	b	1		786
Wachau	autriche	autriche	DAC	AOP	Niederösterreich	t	br	1		787
Wagram	autriche	autriche	DAC	AOP	Niederösterreich	t	bor	1		788
Weinland	autriche	autriche	g.g.A./Landwein	IGP	Niederösterreich, Burgenland, Wien	t		0		795
Weinviertel	autriche	autriche	DAC	AOP	Niederösterreich	t	b	0		789
Weststeiermark	autriche	autriche	DAC	AOP	Steiermark	t	bo	1		790
Wien	autriche	autriche	g.U.	AOP	Wien	et	br	1		791
Wiener Gemischter Satz	autriche	autriche	DAC	AOP	Wien	t	b	1		792
Beaujolais	beaujolais	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	bor	1		0
Brouilly	beaujolais	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Chiroubles	beaujolais	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Chénas	beaujolais	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Coteaux du Lyonnais	beaujolais	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	bor	1		0
Côte de Brouilly	beaujolais	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Fleurie	beaujolais	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Juliénas	beaujolais	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Morgon	beaujolais	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Moulin-à-Vent	beaujolais	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Régnié	beaujolais	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Saint-Amour	beaujolais	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Atlantique	bordeaux	france	IGP	IGP	Sud-Ouest (Aquitaine)	t	bor	1		0
Barsac	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	d	b	1		0
Blaye	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	t	r	1	absente_inao	1
Bourg / Côtes de Bourg / Bourgeais	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	t	br	1		0
Cadillac	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	d	b	1		0
Canon Fronsac	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	t	r	1		0
Crémant de Bordeaux	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	e	bo	1		0
Cérons	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	d	b	1		0
Côtes de Blaye	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	t	b	1	absente_inao	3
Côtes de Bordeaux	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	dt	br	1		0
Côtes de Bordeaux-Saint-Macaire	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	dt	b	1		0
Entre-deux-Mers	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	t	br	1		0
Fronsac	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	t	r	1		0
Graves	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	dt	br	1		0
Graves de Vayres	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	dt	br	1		0
Graves supérieures	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	d	b	1	annulee	0
Haut-Médoc	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	t	r	1		0
Lalande-de-Pomerol	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	t	r	1		0
Listrac-Médoc	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	t	r	1		0
Loupiac	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	d	b	1		0
Lussac Saint-Emilion	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	t	r	1		0
Margaux	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	t	r	1		0
Montagne-Saint-Emilion	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	t	r	1		0
Moulis / Moulis-en-Médoc	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	t	r	1		0
Médoc	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	t	br	1		0
Pauillac	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	t	r	1		0
Pessac-Léognan	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	t	br	1		0
Pomerol	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	t	r	1		0
Premières Côtes de Bordeaux	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	d	b	1		0
Puisseguin Saint-Emilion	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	t	r	1		0
Saint-Emilion	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	t	r	1		0
Saint-Emilion Grand Cru	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	t	r	1		0
Saint-Estèphe	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	t	r	1		0
Saint-Georges-Saint-Emilion	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	t	r	1		0
Saint-Julien	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	t	r	1		0
Sainte-Croix-du-Mont	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	d	b	1		0
Sainte-Foy-Bordeaux	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	dt	br	1	absente_inao	4
Sauternes	bordeaux	france	AOP	AOP	Sud-Ouest (Aquitaine)	d	b	1		0
Aloxe-Corton	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	br	1		0
Auxey-Duresses	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	br	1		0
Beaune	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	br	1		0
Bienvenues-Bâtard-Montrachet	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	b	1		0
Blagny	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Bonnes-Mares	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Bourgogne	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	bor	1		0
Bourgogne aligoté	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	b	1		0
Bourgogne mousseux	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	e	r	1		0
Bourgogne Passe-tout-grains	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	or	1		0
Bouzeron	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	b	1		0
Bâtard-Montrachet	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	b	1		0
Chablis	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	b	1		0
Chablis grand cru	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	b	1		0
Chambertin	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Chambertin-Clos de Bèze	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Chambolle-Musigny	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Chapelle-Chambertin	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Charlemagne	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	b	1		0
Charmes-Chambertin	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Chassagne-Montrachet	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	br	1		0
Chevalier-Montrachet	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	b	1		0
Chorey-lès-Beaune	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	br	1		0
Clos de la Roche	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Clos de Tart	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Clos de Vougeot / Clos Vougeot	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Clos des Lambrays	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Clos Saint-Denis	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Corton	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	br	1		0
Corton-Charlemagne	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	b	1		0
Coteaux bourguignons	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	bor	1		0
Coteaux de l'Auxois	bourgogne	france	IGP	IGP	Bourgogne	dt	bor	1		0
Criots-Bâtard-Montrachet	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	b	1		0
Crémant de Bourgogne	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	e	bo	1		0
Côte de Beaune	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	br	1		0
Côte de Beaune-Villages	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Côte de Nuits-Villages / Vins fins de la Côte de Nuits	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	br	1		0
Echezeaux	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Fixin	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	br	1		0
Gevrey-Chambertin	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Givry	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	br	1		0
Grands-Echezeaux	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Griotte-Chambertin	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Irancy	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
La Grande Rue	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
La Romanée	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
La Tâche	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Ladoix	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	br	1		0
Latricières-Chambertin	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Maranges	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	br	1		0
Marsannay	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	bor	1		0
Mazis-Chambertin	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Mazoyères-Chambertin	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Mercurey	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	br	1		0
Meursault	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	br	1		0
Montagny	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	b	1		0
Monthélie	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	br	1		0
Montrachet	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	b	1		0
Morey-Saint-Denis	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	br	1		0
Musigny	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	br	1		0
Mâcon	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	bor	1		0
Nuits-Saint-Georges	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	br	1		0
Pernand-Vergelesses	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	br	1		0
Petit Chablis	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	b	1		0
Pommard	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Pouilly-Fuissé	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	b	1		0
Pouilly-Loché	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	b	1		0
Pouilly-Vinzelles	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	b	1		0
Puligny-Montrachet	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	br	1		0
Richebourg	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Romanée-Conti	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Romanée-Saint-Vivant	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Ruchottes-Chambertin	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Rully	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	br	1		0
Saint-Aubin	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	br	1		0
Saint-Bris	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	b	1		0
Saint-Romain	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	br	1		0
Saint-Véran	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	b	1		0
Sainte-Marie-la-Blanche	bourgogne	france	IGP	IGP	Bourgogne	t	bor	1		0
Santenay	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	br	1		0
Savigny-lès-Beaune	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	br	1		0
Saône-et-Loire	bourgogne	france	IGP	IGP	Bourgogne	t	bor	0		0
Viré-Clessé	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	dt	b	1		0
Volnay	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Vosne-Romanée	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	r	1		0
Vougeot	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	br	1		0
Vézelay	bourgogne	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	b	1		0
Yonne	bourgogne	france	IGP	IGP	Bourgogne	t	bor	0		0
Champagne	champagne	france	AOP	AOP	Champagne	e	bo	1		0
Coteaux champenois	champagne	france	AOP	AOP	Champagne	t	bor	1		0
Coteaux de Coiffy	champagne	france	IGP	IGP	Champagne	et	bor	1		0
Haute-Marne	champagne	france	IGP	IGP	Champagne	t	bor	1		0
Rosé des Riceys	champagne	france	AOP	AOP	Champagne	t	o	1		0
Île-de-France	champagne	france	IGP	IGP	Champagne	t	bor	1		0
Charentais	charentes	france	IGP	IGP	Cognac (Charentes)	t	bor	1		0
Pineau des Charentes	charentes	france	AOP	AOP	Cognac	v	bor	1		0
Ajaccio	corse	france	AOP	AOP	Provence-Corse	t	bor	1		0
Corse / Vin de Corse	corse	france	AOP	AOP	Provence-Corse	t	bor	1		0
Muscat du Cap Corse	corse	france	AOP	AOP	Provence-Corse	v	b	1		0
Patrimonio	corse	france	AOP	AOP	Provence-Corse	t	bor	1		0
Île de Beauté	corse	france	IGP	IGP	Provence-Corse	t	bor	1		0
3 Riberas	espagne	espagne	IGP	IGP	Navarra	t	bor	1		633
Abadía Retuerta	espagne	espagne	VP	AOP	Castilla y León	t	br	1		527
Abona	espagne	espagne	DOP	AOP	Canarias	deptv	bor	1		528
Alella	espagne	espagne	DOP	AOP	Cataluña	eptv	bor	1		529
Alicante	espagne	espagne	DOP	AOP	Comunitat Valenciana	detv	bor	1		530
Almansa	espagne	espagne	DOP	AOP	Castilla-La Mancha	et	bor	1		531
Altiplano de Sierra Nevada	espagne	espagne	IGP	IGP	Andalucía	t	bor	1		634
Arabako Txakolina / Txakoli de Álava / Chacolí de Álava	espagne	espagne	DOP	AOP	País Vasco	t	bor	1		532
Arlanza	espagne	espagne	DOP	AOP	Castilla y León	t	bor	1		533
Arribes	espagne	espagne	DOP	AOP	Castilla y León	t	bor	1		534
Aylés	espagne	espagne	VP	AOP	Aragón	t	bor	1		535
Bailén	espagne	espagne	IGP	IGP	Andalucía	t	bor	1		635
Bajo Aragón	espagne	espagne	IGP	IGP	Aragón	t	bor	1		636
Barbanza e Iria	espagne	espagne	IGP	IGP	Galicia	t	br	1		637
Betanzos	espagne	espagne	IGP	IGP	Galicia	t	br	1		638
Bierzo	espagne	espagne	DOP	AOP	Castilla y León	t	bor	1		536
Binissalem	espagne	espagne	DOP	AOP	Illes Balears	et	bor	1		537
Bizkaiko Txakolina / Chacolí de Bizkaia / Txakoli de Bizkaia	espagne	espagne	DOP	AOP	País Vasco	t	bor	1		538
Bolandin	espagne	espagne	VP	AOP	Navarra	dt	br	1		539
Bullas	espagne	espagne	DOP	AOP	Región de Murcia	etv	bor	1		540
Calatayud	espagne	espagne	DOP	AOP	Aragón	deptv	bor	1		541
Calzadilla	espagne	espagne	VP	AOP	Castilla-La Mancha	t	r	1		542
Campo de Borja	espagne	espagne	DOP	AOP	Aragón	etv	bor	1		543
Campo de Calatrava	espagne	espagne	DOP	AOP	Castilla-La Mancha	det	bor	1		544
Campo de Cartagena	espagne	espagne	IGP	IGP	Región de Murcia	t	bor	1		639
Campo de La Guardia	espagne	espagne	VP	AOP	Castilla-La Mancha	t	br	1		545
Cangas	espagne	espagne	VC	AOP	Principado de Asturias	t	br	1		546
Cariñena	espagne	espagne	DOP	AOP	Aragón	deptv	bor	1		547
Casa del Blanco	espagne	espagne	VP	AOP	Castilla-La Mancha	t	br	1		548
Castelló	espagne	espagne	IGP	IGP	Comunitat Valenciana	deptv	bor	1		640
Castilla	espagne	espagne	IGP	IGP	Castilla-La Mancha	deptv	bor	1		641
Castilla y León	espagne	espagne	IGP	IGP	Castilla y León	deptv	bor	1		642
Cataluña / Catalunya	espagne	espagne	DOP	AOP	Cataluña	ptv	bor	1		549
Cava	espagne	espagne	DOP	AOP	Aragón, Cataluña, Comunitat Valenciana, Extremadura, La Rioja, Navarra, País Vasco	e	bo	1		550
Cebreros	espagne	espagne	VC	AOP	Castilla y León	t	bor	1		551
Chozas Carrascal	espagne	espagne	VP	AOP	Comunitat Valenciana	t	bor	1		552
Cigales	espagne	espagne	DOP	AOP	Castilla y León	et	bor	1		553
Conca de Barberà	espagne	espagne	DOP	AOP	Cataluña	eptv	bor	1		554
Condado de Huelva	espagne	espagne	DOP	AOP	Andalucía	tv	bor	1		555
Costa de Cantabria	espagne	espagne	IGP	IGP	Cantabria	t	br	1		643
Costers del Segre	espagne	espagne	DOP	AOP	Cataluña	eptv	bor	1		556
Cumbres del Guadalfeo	espagne	espagne	IGP	IGP	Andalucía	t	bor	1		644
Cádiz	espagne	espagne	IGP	IGP	Andalucía	t	bor	1		645
Córdoba	espagne	espagne	IGP	IGP	Andalucía	t	or	1		646
Dehesa del Carrizal	espagne	espagne	VP	AOP	Castilla-La Mancha	t	br	1		557
Dehesa Peñalba	espagne	espagne	VP	AOP	Castilla y León	t	or	1		558
Desierto de Almería	espagne	espagne	IGP	IGP	Andalucía	t	bor	1		647
Dominio de Valdepusa	espagne	espagne	VP	AOP	Castilla-La Mancha	t	r	1		559
El Hierro	espagne	espagne	DOP	AOP	Canarias	detv	bor	1		560
El Terrerazo	espagne	espagne	VP	AOP	Comunitat Valenciana	t	r	1		561
El Vicario	espagne	espagne	VP	AOP	Castilla-La Mancha	t	bor	1		562
Empordà	espagne	espagne	DOP	AOP	Cataluña	deptv	bor	1		563
Extremadura	espagne	espagne	IGP	IGP	Extremadura	ept	bor	1		648
Finca Élez	espagne	espagne	VP	AOP	Castilla-La Mancha	t	bor	1		564
Formentera	espagne	espagne	IGP	IGP	Illes Balears	t	bor	1		649
Getariako Txakolina / Chacolí de Getaria / Txakoli de Getaria	espagne	espagne	DOP	AOP	País Vasco	t	bor	1		565
Gran Canaria	espagne	espagne	DOP	AOP	Canarias	detv	bor	1		566
Granada	espagne	espagne	DOP	AOP	Andalucía	det	bor	1		567
Guijoso	espagne	espagne	VP	AOP	Castilla-La Mancha	t	br	1		568
Ibiza / Eivissa	espagne	espagne	IGP	IGP	Illes Balears	t	bor	1		650
Illes Balears	espagne	espagne	IGP	IGP	Illes Balears	t	bor	1		651
Isla de Menorca / Illa de Menorca	espagne	espagne	IGP	IGP	Illes Balears	t	bor	1		652
Islas Canarias	espagne	espagne	VC	AOP	Canarias	deptv	bor	1		569
Jerez-Xérès-Sherry / Jerez / Xérès / Sherry	espagne	espagne	DOP	AOP	Andalucía	tv	b	1		570
Jumilla	espagne	espagne	DOP	AOP	Castilla-La Mancha, Región de Murcia	tv	bor	1		571
La Gomera	espagne	espagne	DOP	AOP	Canarias	detv	bor	1		572
La Jaraba	espagne	espagne	VP	AOP	Castilla-La Mancha	t	br	1		573
La Mancha	espagne	espagne	DOP	AOP	Castilla-La Mancha	ept	bor	1		574
La Palma	espagne	espagne	DOP	AOP	Canarias	deptv	bor	1		575
Laderas del Genil	espagne	espagne	IGP	IGP	Andalucía	t	bor	1		653
Lanzarote	espagne	espagne	DOP	AOP	Canarias	detv	bor	1		576
Laujar-Alpujarra	espagne	espagne	IGP	IGP	Andalucía	t	bor	1		654
Lebrija	espagne	espagne	VC	AOP	Andalucía	tv	br	1		577
León	espagne	espagne	DOP	AOP	Castilla y León	t	bor	1		578
Liébana	espagne	espagne	IGP	IGP	Cantabria	t	br	1		655
Los Balagueses	espagne	espagne	VP	AOP	Comunitat Valenciana	t	br	1		579
Los Cerrillos	espagne	espagne	VP	AOP	Castilla-La Mancha	t	r	1		580
Los Palacios	espagne	espagne	IGP	IGP	Andalucía	t	b	1		656
Mallorca	espagne	espagne	IGP	IGP	Illes Balears	t	bor	1		657
Manchuela	espagne	espagne	DOP	AOP	Castilla-La Mancha	et	bor	1		581
Manzanilla de Sanlúcar / Manzanilla de Sanlúcar de Barrameda / Manzanilla-Sanlúcar de Barrameda / Manzanilla	espagne	espagne	DOP	AOP	Andalucía	tv	b	1		582
Mondéjar	espagne	espagne	DOP	AOP	Castilla-La Mancha	t	bor	1		583
Monterrei	espagne	espagne	DOP	AOP	Galicia	t	bor	1		584
Montilla-Moriles	espagne	espagne	DOP	AOP	Andalucía	tv	b	1		585
Montsant	espagne	espagne	DOP	AOP	Cataluña	tv	bor	1		586
Murcia	espagne	espagne	IGP	IGP	Región de Murcia	dptv	bor	1		658
Málaga	espagne	espagne	DOP	AOP	Andalucía	dtv	b	1		587
Méntrida	espagne	espagne	DOP	AOP	Castilla-La Mancha	et	bor	1		588
Navarra	espagne	espagne	DOP	AOP	Navarra	tv	bor	1		589
Norte de Almería	espagne	espagne	IGP	IGP	Andalucía	t	bor	1		659
Pago de Arínzano	espagne	espagne	VP	AOP	Navarra	t	br	1		590
Pago de Otazu	espagne	espagne	VP	AOP	Navarra	t	br	1		591
Pago Florentino	espagne	espagne	VP	AOP	Castilla-La Mancha	t	r	1		592
Penedès	espagne	espagne	DOP	AOP	Cataluña	deptv	bor	1		593
Pla de Bages	espagne	espagne	DOP	AOP	Cataluña	eptv	bor	1		594
Pla i Llevant	espagne	espagne	DOP	AOP	Illes Balears	eptv	bor	1		595
Prado de Irache	espagne	espagne	VP	AOP	Navarra	t	r	1		596
Priorat / Priorato	espagne	espagne	DOCa	AOP	Cataluña	dtv	bor	1		597
Ribeira Sacra	espagne	espagne	DOP	AOP	Galicia	t	bor	1		598
Ribeiras do Morrazo	espagne	espagne	IGP	IGP	Galicia	t	br	1		660
Ribeiro	espagne	espagne	DOP	AOP	Galicia	det	bor	1		599
Ribera del Andarax	espagne	espagne	IGP	IGP	Andalucía	t	bor	1		661
Ribera del Duero	espagne	espagne	DOP	AOP	Castilla y León	t	bor	1		600
Ribera del Guadiana	espagne	espagne	DOP	AOP	Extremadura	ept	bor	1		601
Ribera del Gállego - Cinco Villas	espagne	espagne	IGP	IGP	Aragón	t	bor	1		662
Ribera del Jiloca	espagne	espagne	IGP	IGP	Aragón	t	bor	1		663
Ribera del Júcar	espagne	espagne	DOP	AOP	Castilla-La Mancha	t	bor	1		602
Ribera del Queiles	espagne	espagne	IGP	IGP	Aragón, Navarra	t	r	1		664
Rioja	espagne	espagne	DOCa	AOP	La Rioja, Navarra, País Vasco	et	bor	1		603
Rosalejo	espagne	espagne	VP	AOP	Castilla-La Mancha	t	r	1		604
Rueda	espagne	espagne	DOP	AOP	Castilla y León	etv	bor	1		605
Rías Baixas	espagne	espagne	DOP	AOP	Galicia	et	br	1		606
Río Negro	espagne	espagne	VP	AOP	Castilla-La Mancha	t	br	1		607
Serra de Tramuntana-Costa Nord	espagne	espagne	IGP	IGP	Illes Balears	t	bor	1		665
Sierra de Salamanca	espagne	espagne	VC	AOP	Castilla y León	t	bor	1		608
Sierra Norte de Sevilla	espagne	espagne	IGP	IGP	Andalucía	t	bor	1		666
Sierra Sur de Jaén	espagne	espagne	IGP	IGP	Andalucía	t	bor	1		667
Sierras de Las Estancias y Los Filabres	espagne	espagne	IGP	IGP	Andalucía	t	bor	1		668
Sierras de Málaga	espagne	espagne	DOP	AOP	Andalucía	dt	bor	1		609
Somontano	espagne	espagne	DOP	AOP	Aragón	etv	bor	1		610
Tacoronte-Acentejo	espagne	espagne	DOP	AOP	Canarias	deptv	bor	1		611
Tarragona	espagne	espagne	DOP	AOP	Cataluña	deptv	bor	1		612
Terra Alta	espagne	espagne	DOP	AOP	Cataluña	eptv	bor	1		613
Terras do Navia	espagne	espagne	IGP	IGP	Principado de Asturias	t	br	1		669
Tharsys	espagne	espagne	VP	AOP	Comunitat Valenciana	et	bor	1		614
Tierra del Vino de Zamora	espagne	espagne	DOP	AOP	Castilla y León	t	bor	1		615
Toro	espagne	espagne	DOP	AOP	Castilla y León	et	bor	1		616
Torreperogil	espagne	espagne	IGP	IGP	Andalucía	t	bor	1		670
Uclés	espagne	espagne	DOP	AOP	Castilla-La Mancha	et	bor	1		617
Urbezo	espagne	espagne	VP	AOP	Aragón	t	bor	1		618
Urueña	espagne	espagne	VP	AOP	Castilla y León	t	or	1		619
Utiel-Requena	espagne	espagne	DOP	AOP	Comunitat Valenciana	eptv	bor	1		620
Valdejalón	espagne	espagne	IGP	IGP	Aragón	tv	bor	1		671
Valdeorras	espagne	espagne	DOP	AOP	Galicia	det	bor	1		621
Valdepeñas	espagne	espagne	DOP	AOP	Castilla-La Mancha	et	bor	1		622
Valencia	espagne	espagne	DOP	AOP	Comunitat Valenciana	eptv	bor	1		623
Valle de Güímar	espagne	espagne	DOP	AOP	Canarias	deptv	bor	1		624
Valle de la Orotava	espagne	espagne	DOP	AOP	Canarias	detv	bor	1		625
Valle del Cinca	espagne	espagne	IGP	IGP	Aragón	t	bor	1		672
Valle del Miño-Ourense / Val do Miño-Ourense	espagne	espagne	IGP	IGP	Galicia	t	br	1		673
Vallegarcía	espagne	espagne	VP	AOP	Castilla-La Mancha	t	br	1		626
Valles de Benavente	espagne	espagne	VC	AOP	Castilla y León	t	bor	1		627
Valles de Sadacia	espagne	espagne	IGP	IGP	La Rioja	t	b	1		674
Valtiendas	espagne	espagne	VC	AOP	Castilla y León	t	or	1		628
Vera de Estenas	espagne	espagne	VP	AOP	Comunitat Valenciana	t	bor	1		629
Villaviciosa de Córdoba	espagne	espagne	IGP	IGP	Andalucía	dt	b	1		675
Vinos de Madrid	espagne	espagne	DOP	AOP	Comunidad de Madrid	et	bor	1		630
Ycoden-Daute-Isora	espagne	espagne	DOP	AOP	Canarias	detv	bor	1		631
Yecla	espagne	espagne	DOP	AOP	Región de Murcia	etv	bor	1		632
Adelaida District	etats_unis	etats_unis	AVA	IG	California	*		0		797
Alexander Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Alexandria Lakes	etats_unis	etats_unis	AVA	IG	Minnesota	*		0		797
Alisos Canyon	etats_unis	etats_unis	AVA	IG	California	*		0		797
Alta Mesa	etats_unis	etats_unis	AVA	IG	California	*		0		797
Altus	etats_unis	etats_unis	AVA	IG	Arkansas	*		0		797
Ancient Lakes of Columbia Valley	etats_unis	etats_unis	AVA	IG	Washington	*		0		797
Anderson Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Antelope Valley of the California High Desert	etats_unis	etats_unis	AVA	IG	California	*		0		797
Appalachian High Country	etats_unis	etats_unis	AVA	IG	North Carolina, Tennessee, Virginia	*		0		797
Applegate Valley	etats_unis	etats_unis	AVA	IG	Oregon	*		0		797
Arkansas Mountain	etats_unis	etats_unis	AVA	IG	Arkansas	*		0		797
Arroyo Grande Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Arroyo Seco	etats_unis	etats_unis	AVA	IG	California	*		0		797
Atlas Peak	etats_unis	etats_unis	AVA	IG	California	*		0		797
Augusta	etats_unis	etats_unis	AVA	IG	Missouri	*		0		797
Ballard Canyon	etats_unis	etats_unis	AVA	IG	California	*		0		797
Bell Mountain	etats_unis	etats_unis	AVA	IG	Texas	*		0		797
Ben Lomond Mountain	etats_unis	etats_unis	AVA	IG	California	*		0		797
Benmore Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Bennett Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Beverly, Washington	etats_unis	etats_unis	AVA	IG	Washington	*		0		797
Big Valley District-Lake County	etats_unis	etats_unis	AVA	IG	California	*		0		797
Borden Ranch	etats_unis	etats_unis	AVA	IG	California	*		0		797
California Shenandoah Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Calistoga	etats_unis	etats_unis	AVA	IG	California	*		0		797
Candy Mountain	etats_unis	etats_unis	AVA	IG	Washington	*		0		797
Capay Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Cape May Peninsula	etats_unis	etats_unis	AVA	IG	New Jersey	*		0		797
Carmel Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Catoctin	etats_unis	etats_unis	AVA	IG	Maryland	*		0		797
Cayuga Lake	etats_unis	etats_unis	AVA	IG	New York	*		0		797
Central Coast	etats_unis	etats_unis	AVA	IG	California	*		0		797
Central Delaware Valley	etats_unis	etats_unis	AVA	IG	New Jersey, Pennsylvania	*		0		797
Chalk Hill	etats_unis	etats_unis	AVA	IG	California	*		0		797
Chalone	etats_unis	etats_unis	AVA	IG	California	*		0		797
Champlain Valley of New York	etats_unis	etats_unis	AVA	IG	New York	*		0		797
Chehalem Mountains	etats_unis	etats_unis	AVA	IG	Oregon	*		0		797
Chiles Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Cienega Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Clarksburg	etats_unis	etats_unis	AVA	IG	California	*		0		797
Clear Lake	etats_unis	etats_unis	AVA	IG	California	*		0		797
Clements Hills	etats_unis	etats_unis	AVA	IG	California	*		0		797
Cole Ranch	etats_unis	etats_unis	AVA	IG	California	*		0		797
Columbia Gorge	etats_unis	etats_unis	AVA	IG	Oregon, Washington	*		0		797
Columbia Hills	etats_unis	etats_unis	AVA	IG	Washington	*		0		797
Columbia Valley	etats_unis	etats_unis	AVA	IG	Oregon, Washington	*		0		797
Comptche	etats_unis	etats_unis	AVA	IG	California	*		0		797
Contra Costa	etats_unis	etats_unis	AVA	IG	California	*		0		797
Coombsville	etats_unis	etats_unis	AVA	IG	California	*		0		797
Cosumnes River	etats_unis	etats_unis	AVA	IG	California	*		0		797
Covelo	etats_unis	etats_unis	AVA	IG	California	*		0		797
Crest of the Blue Ridge Henderson County	etats_unis	etats_unis	AVA	IG	North Carolina	*		0		797
Creston District	etats_unis	etats_unis	AVA	IG	California	*		0		797
Crystal Springs of Napa Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Cucamonga Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Cumberland Valley	etats_unis	etats_unis	AVA	IG	Maryland, Pennsylvania	*		0		797
Dahlonega Plateau	etats_unis	etats_unis	AVA	IG	Georgia	*		0		797
Diablo Grande	etats_unis	etats_unis	AVA	IG	California	*		0		797
Diamond Mountain District	etats_unis	etats_unis	AVA	IG	California	*		0		797
Dos Rios	etats_unis	etats_unis	AVA	IG	California	*		0		797
Dry Creek Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Dundee Hills	etats_unis	etats_unis	AVA	IG	Oregon	*		0		797
Dunnigan Hills	etats_unis	etats_unis	AVA	IG	California	*		0		797
Eagle Foothills	etats_unis	etats_unis	AVA	IG	Idaho	*		0		797
Eagle Peak Mendocino County	etats_unis	etats_unis	AVA	IG	California	*		0		797
Eastern Connecticut Highlands	etats_unis	etats_unis	AVA	IG	Connecticut	*		0		797
Edna Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
El Dorado	etats_unis	etats_unis	AVA	IG	California	*		0		797
El Pomar District	etats_unis	etats_unis	AVA	IG	California	*		0		797
Elkton Oregon	etats_unis	etats_unis	AVA	IG	Oregon	*		0		797
Eola-Amity Hills	etats_unis	etats_unis	AVA	IG	Oregon	*		0		797
Escondido Valley	etats_unis	etats_unis	AVA	IG	Texas	*		0		797
Fair Play	etats_unis	etats_unis	AVA	IG	California	*		0		797
Fennville	etats_unis	etats_unis	AVA	IG	Michigan	*		0		797
Fiddletown	etats_unis	etats_unis	AVA	IG	California	*		0		797
Finger Lakes	etats_unis	etats_unis	AVA	IG	New York	*		0		797
Fort Ross-Seaview	etats_unis	etats_unis	AVA	IG	California	*		0		797
Fountaingrove District	etats_unis	etats_unis	AVA	IG	California	*		0		797
Fredericksburg in the Texas Hill Country	etats_unis	etats_unis	AVA	IG	Texas	*		0		797
Gabilan Mountains	etats_unis	etats_unis	AVA	IG	California	*		0		797
Goose Gap	etats_unis	etats_unis	AVA	IG	Washington	*		0		797
Grand River Valley	etats_unis	etats_unis	AVA	IG	Ohio	*		0		797
Grand Valley	etats_unis	etats_unis	AVA	IG	Colorado	*		0		797
Green Valley of Russian River Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Guenoc Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Hames Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Happy Canyon of Santa Barbara	etats_unis	etats_unis	AVA	IG	California	*		0		797
Haw River Valley	etats_unis	etats_unis	AVA	IG	North Carolina	*		0		797
Hermann	etats_unis	etats_unis	AVA	IG	Missouri	*		0		797
High Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Horse Heaven Hills	etats_unis	etats_unis	AVA	IG	Washington	*		0		797
Howell Mountain	etats_unis	etats_unis	AVA	IG	California	*		0		797
Hudson River Region	etats_unis	etats_unis	AVA	IG	New York	*		0		797
Indiana Uplands	etats_unis	etats_unis	AVA	IG	Indiana	*		0		797
Inwood Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Isle St. George	etats_unis	etats_unis	AVA	IG	Ohio	*		0		797
Jahant	etats_unis	etats_unis	AVA	IG	California	*		0		797
Kanawha River Valley	etats_unis	etats_unis	AVA	IG	West Virginia	*		0		797
Kelsey Bench-Lake County	etats_unis	etats_unis	AVA	IG	California	*		0		797
Knights Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Lake Chelan	etats_unis	etats_unis	AVA	IG	Washington	*		0		797
Lake Erie	etats_unis	etats_unis	AVA	IG	New York, Ohio, Pennsylvania	*		0		797
Lake Michigan Shore	etats_unis	etats_unis	AVA	IG	Michigan	*		0		797
Lake Wisconsin	etats_unis	etats_unis	AVA	IG	Wisconsin	*		0		797
Lamorinda	etats_unis	etats_unis	AVA	IG	California	*		0		797
Lancaster Valley	etats_unis	etats_unis	AVA	IG	Pennsylvania	*		0		797
Laurelwood District	etats_unis	etats_unis	AVA	IG	Oregon	*		0		797
Leelanau Peninsula	etats_unis	etats_unis	AVA	IG	Michigan	*		0		797
Lehigh Valley	etats_unis	etats_unis	AVA	IG	Pennsylvania	*		0		797
Leona Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Lewis-Clark Valley	etats_unis	etats_unis	AVA	IG	Idaho, Washington	*		0		797
Lime Kiln Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Linganore	etats_unis	etats_unis	AVA	IG	Maryland	*		0		797
Livermore Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Lodi	etats_unis	etats_unis	AVA	IG	California	*		0		797
Loess Hills District	etats_unis	etats_unis	AVA	IG	Iowa, Missouri	*		0		797
Long Island	etats_unis	etats_unis	AVA	IG	New York	*		0		797
Long Valley-Lake County	etats_unis	etats_unis	AVA	IG	California	*		0		797
Loramie Creek	etats_unis	etats_unis	AVA	IG	Ohio	*		0		797
Los Carneros	etats_unis	etats_unis	AVA	IG	California	*		0		797
Los Olivos District	etats_unis	etats_unis	AVA	IG	California	*		0		797
Lower Long Tom	etats_unis	etats_unis	AVA	IG	Oregon	*		0		797
Madera	etats_unis	etats_unis	AVA	IG	California	*		0		797
Malibu Coast	etats_unis	etats_unis	AVA	IG	California	*		0		797
Malibu-Newton Canyon	etats_unis	etats_unis	AVA	IG	California	*		0		797
Manton Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Martha's Vineyard	etats_unis	etats_unis	AVA	IG	Massachusetts	*		0		797
McDowell Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
McMinnville	etats_unis	etats_unis	AVA	IG	Oregon	*		0		797
Mendocino	etats_unis	etats_unis	AVA	IG	California	*		0		797
Mendocino Ridge	etats_unis	etats_unis	AVA	IG	California	*		0		797
Merritt Island	etats_unis	etats_unis	AVA	IG	California	*		0		797
Mesilla Valley	etats_unis	etats_unis	AVA	IG	New Mexico, Texas	*		0		797
Middle Rio Grande Valley	etats_unis	etats_unis	AVA	IG	New Mexico	*		0		797
Middleburg Virginia	etats_unis	etats_unis	AVA	IG	Virginia	*		0		797
Mimbres Valley	etats_unis	etats_unis	AVA	IG	New Mexico	*		0		797
Mississippi Delta	etats_unis	etats_unis	AVA	IG	Mississippi, Louisiana, Tennessee	*		0		797
Mokelumne River	etats_unis	etats_unis	AVA	IG	California	*		0		797
Monterey	etats_unis	etats_unis	AVA	IG	California	*		0		797
Monticello	etats_unis	etats_unis	AVA	IG	Virginia	*		0		797
Moon Mountain District Sonoma County	etats_unis	etats_unis	AVA	IG	California	*		0		797
Mount Pisgah, Polk County, Oregon	etats_unis	etats_unis	AVA	IG	Oregon	*		0		797
Mt. Harlan	etats_unis	etats_unis	AVA	IG	California	*		0		797
Mt. Veeder	etats_unis	etats_unis	AVA	IG	California	*		0		797
Naches Heights	etats_unis	etats_unis	AVA	IG	Washington	*		0		797
Napa Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Nashoba Valley	etats_unis	etats_unis	AVA	IG	Massachusetts	*		0		797
Niagara Escarpment	etats_unis	etats_unis	AVA	IG	New York	*		0		797
Nine Lakes of East Tennessee	etats_unis	etats_unis	AVA	IG	Tennessee	*		0		797
North Coast	etats_unis	etats_unis	AVA	IG	California	*		0		797
North Fork of Long Island	etats_unis	etats_unis	AVA	IG	New York	*		0		797
North Fork of Roanoke	etats_unis	etats_unis	AVA	IG	Virginia	*		0		797
North Yuba	etats_unis	etats_unis	AVA	IG	California	*		0		797
Northern Neck George Washington Birthplace	etats_unis	etats_unis	AVA	IG	Virginia	*		0		797
Northern Sonoma	etats_unis	etats_unis	AVA	IG	California	*		0		797
Oak Knoll District of Napa Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Oakville	etats_unis	etats_unis	AVA	IG	California	*		0		797
Ohio River Valley	etats_unis	etats_unis	AVA	IG	Indiana, Kentucky, Ohio, West Virginia	*		0		797
Old Mission Peninsula	etats_unis	etats_unis	AVA	IG	Michigan	*		0		797
Outer Coastal Plain	etats_unis	etats_unis	AVA	IG	New Jersey	*		0		797
Ozark Highlands	etats_unis	etats_unis	AVA	IG	Missouri	*		0		797
Ozark Mountain	etats_unis	etats_unis	AVA	IG	Arkansas, Missouri, Oklahoma	*		0		797
Pacheco Pass	etats_unis	etats_unis	AVA	IG	California	*		0		797
Paicines	etats_unis	etats_unis	AVA	IG	California	*		0		797
Palos Verdes Peninsula	etats_unis	etats_unis	AVA	IG	California	*		0		797
Paso Robles	etats_unis	etats_unis	AVA	IG	California	*		0		797
Paso Robles Estrella District	etats_unis	etats_unis	AVA	IG	California	*		0		797
Paso Robles Geneseo District	etats_unis	etats_unis	AVA	IG	California	*		0		797
Paso Robles Highlands District	etats_unis	etats_unis	AVA	IG	California	*		0		797
Paso Robles Willow Creek District	etats_unis	etats_unis	AVA	IG	California	*		0		797
Paulsell Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Petaluma Gap	etats_unis	etats_unis	AVA	IG	California	*		0		797
Pine Mountain-Cloverdale Peak	etats_unis	etats_unis	AVA	IG	California	*		0		797
Potter Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Puget Sound	etats_unis	etats_unis	AVA	IG	Washington	*		0		797
Ramona Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Rattlesnake Hills	etats_unis	etats_unis	AVA	IG	Washington	*		0		797
Red Hill Douglas County, Oregon	etats_unis	etats_unis	AVA	IG	Oregon	*		0		797
Red Hills Lake County	etats_unis	etats_unis	AVA	IG	California	*		0		797
Red Mountain	etats_unis	etats_unis	AVA	IG	Washington	*		0		797
Redwood Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Ribbon Ridge	etats_unis	etats_unis	AVA	IG	Oregon	*		0		797
River Junction	etats_unis	etats_unis	AVA	IG	California	*		0		797
Rockpile	etats_unis	etats_unis	AVA	IG	California	*		0		797
Rocky Knob	etats_unis	etats_unis	AVA	IG	Virginia	*		0		797
Rocky Reach	etats_unis	etats_unis	AVA	IG	Washington	*		0		797
Rogue Valley	etats_unis	etats_unis	AVA	IG	Oregon	*		0		797
Royal Slope	etats_unis	etats_unis	AVA	IG	Washington	*		0		797
Russian River Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Rutherford	etats_unis	etats_unis	AVA	IG	California	*		0		797
Saddle Rock-Malibu	etats_unis	etats_unis	AVA	IG	California	*		0		797
Salado Creek	etats_unis	etats_unis	AVA	IG	California	*		0		797
San Antonio Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
San Benito	etats_unis	etats_unis	AVA	IG	California	*		0		797
San Bernabe	etats_unis	etats_unis	AVA	IG	California	*		0		797
San Francisco Bay	etats_unis	etats_unis	AVA	IG	California	*		0		797
San Juan Creek	etats_unis	etats_unis	AVA	IG	California	*		0		797
San Lucas	etats_unis	etats_unis	AVA	IG	California	*		0		797
San Luis Obispo Coast	etats_unis	etats_unis	AVA	IG	California	*		0		797
San Luis Rey	etats_unis	etats_unis	AVA	IG	California	*		0		797
San Miguel District	etats_unis	etats_unis	AVA	IG	California	*		0		797
San Pasqual Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
San Ysidro District	etats_unis	etats_unis	AVA	IG	California	*		0		797
Santa Clara Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Santa Cruz Mountains	etats_unis	etats_unis	AVA	IG	California	*		0		797
Santa Lucia Highlands	etats_unis	etats_unis	AVA	IG	California	*		0		797
Santa Margarita Ranch	etats_unis	etats_unis	AVA	IG	California	*		0		797
Santa Maria Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Santa Ynez Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Seiad Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Seneca Lake	etats_unis	etats_unis	AVA	IG	New York	*		0		797
Shawnee Hills	etats_unis	etats_unis	AVA	IG	Illinois	*		0		797
Shenandoah Valley	etats_unis	etats_unis	AVA	IG	Virginia, West Virginia	*		0		797
Sierra Foothills	etats_unis	etats_unis	AVA	IG	California	*		0		797
Sierra Pelona Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Sloughhouse	etats_unis	etats_unis	AVA	IG	California	*		0		797
Snake River Valley	etats_unis	etats_unis	AVA	IG	Idaho, Oregon	*		0		797
Snipes Mountain	etats_unis	etats_unis	AVA	IG	Washington	*		0		797
Solano County Green Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Sonoita	etats_unis	etats_unis	AVA	IG	Arizona	*		0		797
Sonoma Coast	etats_unis	etats_unis	AVA	IG	California	*		0		797
Sonoma Mountain	etats_unis	etats_unis	AVA	IG	California	*		0		797
Sonoma Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
South Coast	etats_unis	etats_unis	AVA	IG	California	*		0		797
Southeastern New England	etats_unis	etats_unis	AVA	IG	Connecticut, Rhode Island, Massachusetts	*		0		797
Southern Oregon	etats_unis	etats_unis	AVA	IG	Oregon	*		0		797
Spring Mountain District	etats_unis	etats_unis	AVA	IG	California	*		0		797
Squaw Valley-Miramonte	etats_unis	etats_unis	AVA	IG	California	*		0		797
St. Helena	etats_unis	etats_unis	AVA	IG	California	*		0		797
Sta. Rita Hills	etats_unis	etats_unis	AVA	IG	California	*		0		797
Stags Leap District	etats_unis	etats_unis	AVA	IG	California	*		0		797
Suisun Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Swan Creek	etats_unis	etats_unis	AVA	IG	North Carolina	*		0		797
Tehachapi Mountains	etats_unis	etats_unis	AVA	IG	California	*		0		797
Temecula Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Templeton Gap District	etats_unis	etats_unis	AVA	IG	California	*		0		797
Texas Davis Mountains	etats_unis	etats_unis	AVA	IG	Texas	*		0		797
Texas High Plains	etats_unis	etats_unis	AVA	IG	Texas	*		0		797
Texas Hill Country	etats_unis	etats_unis	AVA	IG	Texas	*		0		797
Texoma	etats_unis	etats_unis	AVA	IG	Texas	*		0		797
The Burn of Columbia Valley	etats_unis	etats_unis	AVA	IG	Washington	*		0		797
The Hamptons, Long Island	etats_unis	etats_unis	AVA	IG	New York	*		0		797
The Rocks District of Milton-Freewater	etats_unis	etats_unis	AVA	IG	Oregon	*		0		797
Tip of the Mitt	etats_unis	etats_unis	AVA	IG	Michigan	*		0		797
Tracy Hills	etats_unis	etats_unis	AVA	IG	California	*		0		797
Trinity Lakes	etats_unis	etats_unis	AVA	IG	California	*		0		797
Tryon Foothills	etats_unis	etats_unis	AVA	IG	North Carolina	*		0		797
Tualatin Hills	etats_unis	etats_unis	AVA	IG	Oregon	*		0		797
Ulupalakua	etats_unis	etats_unis	AVA	IG	Hawaii	*		0		797
Umpqua Valley	etats_unis	etats_unis	AVA	IG	Oregon	*		0		797
Upper Cumberland	etats_unis	etats_unis	AVA	IG	Tennessee	*		0		797
Upper Hiwassee Highlands	etats_unis	etats_unis	AVA	IG	Georgia, North Carolina	*		0		797
Upper Hudson	etats_unis	etats_unis	AVA	IG	New York	*		0		797
Upper Lake Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Upper Mississippi River Valley	etats_unis	etats_unis	AVA	IG	Illinois, Iowa, Minnesota, Wisconsin	*		0		797
Van Duzer Corridor	etats_unis	etats_unis	AVA	IG	Oregon	*		0		797
Verde Valley	etats_unis	etats_unis	AVA	IG	Arizona	*		0		797
Virginia Peninsula	etats_unis	etats_unis	AVA	IG	Virginia	*		0		797
Virginia's Eastern Shore	etats_unis	etats_unis	AVA	IG	Virginia	*		0		797
Wahluke Slope	etats_unis	etats_unis	AVA	IG	Washington	*		0		797
Walla Walla Valley	etats_unis	etats_unis	AVA	IG	Oregon, Washington	*		0		797
Warren Hills	etats_unis	etats_unis	AVA	IG	New Jersey	*		0		797
West Elks	etats_unis	etats_unis	AVA	IG	Colorado	*		0		797
West Sonoma Coast	etats_unis	etats_unis	AVA	IG	California	*		0		797
Western Connecticut Highlands	etats_unis	etats_unis	AVA	IG	Connecticut	*		0		797
White Bluffs	etats_unis	etats_unis	AVA	IG	Washington	*		0		797
Wild Horse Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Willamette Valley	etats_unis	etats_unis	AVA	IG	Oregon	*		0		797
Willcox	etats_unis	etats_unis	AVA	IG	Arizona	*		0		797
Willow Creek	etats_unis	etats_unis	AVA	IG	California	*		0		797
Winters Highlands	etats_unis	etats_unis	AVA	IG	California	*		0		797
Wisconsin Ledge	etats_unis	etats_unis	AVA	IG	Wisconsin	*		0		797
Yadkin Valley	etats_unis	etats_unis	AVA	IG	North Carolina	*		0		797
Yakima Valley	etats_unis	etats_unis	AVA	IG	Washington	*		0		797
Yamhill-Carlton	etats_unis	etats_unis	AVA	IG	Oregon	*		0		797
York Mountain	etats_unis	etats_unis	AVA	IG	California	*		0		797
Yorkville Highlands	etats_unis	etats_unis	AVA	IG	California	*		0		797
Yountville	etats_unis	etats_unis	AVA	IG	California	*		0		797
Yucaipa Valley	etats_unis	etats_unis	AVA	IG	California	*		0		797
Abruzzo	italie	italie	DOC	AOP	Abruzzo	det	bor	1		5
Aglianico del Taburno	italie	italie	DOCG	AOP	Campania	t	or	1		6
Aglianico del Vulture	italie	italie	DOC	AOP	Basilicata	et	r	1		7
Aglianico del Vulture Superiore	italie	italie	DOCG	AOP	Basilicata	t	r	1		8
Alba	italie	italie	DOC	AOP	Piemonte	t	r	1		9
Albugnano	italie	italie	DOC	AOP	Piemonte	t	or	1		10
Alcamo	italie	italie	DOC	AOP	Sicilia	et	bor	1		11
Aleatico di Gradoli	italie	italie	DOC	AOP	Lazio	tv	r	1		12
Aleatico di Puglia	italie	italie	DOC	AOP	Puglia	tv	r	1		13
Alezio	italie	italie	DOC	AOP	Puglia	t	or	1		14
Alghero	italie	italie	DOC	AOP	Sardegna	deptv	bor	1		15
Allerona	italie	italie	IGT	IGP	Umbria	pt	br	1		416
Alpi Retiche	italie	italie	IGT	IGP	Lombardia	dept	bor	1		417
Alta Langa	italie	italie	DOCG	AOP	Piemonte	e	bo	1		16
Alta Valle della Greve	italie	italie	IGT	IGP	Toscana	t	bor	1		418
Alto Adige / dell'Alto Adige / Südtirol / Südtiroler	italie	italie	DOC	AOP	Alto Adige	det	bor	1		17
Alto Livenza	italie	italie	IGT	IGP	Friuli Venezia Giulia, Veneto	pt	bor	1		419
Alto Mincio	italie	italie	IGT	IGP	Lombardia	pt	bor	1		420
Amarone della Valpolicella	italie	italie	DOCG	AOP	Veneto	t	r	1		18
Amelia	italie	italie	DOC	AOP	Umbria	t	bor	1		19
Anagni	italie	italie	IGT	IGP	Lazio	t	br	1		421
Ansonica Costa dell'Argentario	italie	italie	DOC	AOP	Toscana	t	b	1		20
Aprilia	italie	italie	DOC	AOP	Lazio	t	bor	1		21
Arborea	italie	italie	DOC	AOP	Sardegna	pt	bor	1		22
Arcole	italie	italie	DOC	AOP	Veneto	ept	bor	1		23
Arghillà	italie	italie	IGT	IGP	Calabria	t	or	1		422
Asolo Montello / Montello Asolo	italie	italie	DOC	AOP	Veneto	et	br	1		24
Asolo Prosecco / Asolo	italie	italie	DOCG	AOP	Veneto	ept	b	1		25
Assisi	italie	italie	DOC	AOP	Umbria	t	br	1		26
Asti	italie	italie	DOCG	AOP	Piemonte	et	bo	1		27
Atina	italie	italie	DOC	AOP	Lazio	t	br	1		28
Aversa	italie	italie	DOC	AOP	Campania	et	b	1		29
Avola	italie	italie	IGT	IGP	Sicilia	t	bor	1		423
Bagnoli di Sopra / Bagnoli	italie	italie	DOC	AOP	Veneto	etv	bor	1		30
Bagnoli Friularo / Friularo di Bagnoli	italie	italie	DOCG	AOP	Veneto	t	r	1		31
Barbagia	italie	italie	IGT	IGP	Sardegna	pt	bor	1		424
Barbaresco	italie	italie	DOCG	AOP	Piemonte	t	r	1		32
Barbera d'Alba	italie	italie	DOC	AOP	Piemonte	t	r	1		33
Barbera d'Asti	italie	italie	DOCG	AOP	Piemonte	t	r	1		34
Barbera del Monferrato	italie	italie	DOC	AOP	Piemonte	pt	r	1		35
Barbera del Monferrato Superiore	italie	italie	DOCG	AOP	Piemonte	t	r	1		36
Barco Reale di Carmignano	italie	italie	DOC	AOP	Toscana	t	or	1		37
Bardolino	italie	italie	DOC	AOP	Veneto	et	or	1		38
Bardolino Superiore	italie	italie	DOCG	AOP	Veneto	t	r	1		39
Barletta	italie	italie	DOC	AOP	Puglia	pt	bor	1		40
Barolo	italie	italie	DOCG	AOP	Piemonte	t	r	1		41
Basilicata	italie	italie	IGT	IGP	Basilicata	pt	bor	1		425
Benaco Bresciano	italie	italie	IGT	IGP	Lombardia	pt	br	1		426
Benevento / Beneventano	italie	italie	IGT	IGP	Campania	dpt	bor	1		427
Bergamasca	italie	italie	IGT	IGP	Lombardia	t	bor	1		428
Bettona	italie	italie	IGT	IGP	Umbria	pt	br	1		429
Bianchello del Metauro	italie	italie	DOC	AOP	Marche	et	b	1		42
Bianco Capena	italie	italie	DOC	AOP	Lazio	t	b	1		43
Bianco del Sillaro / Sillaro	italie	italie	IGT	IGP	Emilia-Romagna	pt	b	1		430
Bianco dell'Empolese	italie	italie	DOC	AOP	Toscana	dt	b	1		44
Bianco di Pitigliano	italie	italie	DOC	AOP	Toscana	et	b	1		45
Biferno	italie	italie	DOC	AOP	Molise	t	bor	1		46
Bivongi	italie	italie	DOC	AOP	Calabria	t	bor	1		47
Boca	italie	italie	DOC	AOP	Piemonte	t	r	1		48
Bolgheri	italie	italie	DOC	AOP	Toscana	t	bor	1		49
Bolgheri Sassicaia	italie	italie	DOC	AOP	Toscana	t	r	1		50
Bonarda dell'Oltrepò Pavese	italie	italie	DOC	AOP	Lombardia	pt	r	1		51
Bosco Eliceo	italie	italie	DOC	AOP	Emilia-Romagna	pt	br	1		52
Botticino	italie	italie	DOC	AOP	Lombardia	t	r	1		53
Brachetto d'Acqui / Acqui	italie	italie	DOCG	AOP	Piemonte	et	or	1		54
Bramaterra	italie	italie	DOC	AOP	Piemonte	t	r	1		55
Breganze	italie	italie	DOC	AOP	Veneto	et	br	1		56
Brindisi	italie	italie	DOC	AOP	Puglia	et	bor	1		57
Brunello di Montalcino	italie	italie	DOCG	AOP	Toscana	t	r	1		58
Buttafuoco dell'Oltrepò Pavese / Buttafuoco	italie	italie	DOC	AOP	Lombardia	pt	r	1		59
Cacc'e mmitte di Lucera	italie	italie	DOC	AOP	Puglia	t	r	1		60
Cagliari	italie	italie	DOC	AOP	Sardegna	et	br	1		61
Calabria	italie	italie	IGT	IGP	Calabria	ept	bor	1		431
Calosso	italie	italie	DOC	AOP	Piemonte	t	r	1		62
Camarro	italie	italie	IGT	IGP	Sicilia	pt	bor	1		432
Campania	italie	italie	IGT	IGP	Campania	dptv	bor	1		433
Campi Flegrei	italie	italie	DOC	AOP	Campania	det	bor	1		63
Campidano di Terralba / Terralba	italie	italie	DOC	AOP	Sardegna	t	r	1		64
Canavese	italie	italie	DOC	AOP	Piemonte	et	bor	1		65
Candia dei Colli Apuani	italie	italie	DOC	AOP	Toscana	pt	bor	1		66
Canelli	italie	italie	DOCG	AOP	Piemonte	t	b	1		67
Cannara	italie	italie	IGT	IGP	Umbria	t	r	1		434
Cannellino di Frascati	italie	italie	DOCG	AOP	Lazio	t	b	1		68
Cannonau di Sardegna	italie	italie	DOC	AOP	Sardegna	dtv	r	1		69
Capalbio	italie	italie	DOC	AOP	Toscana	t	bor	1		70
Capri	italie	italie	DOC	AOP	Campania	t	br	1		71
Capriano del Colle	italie	italie	DOC	AOP	Lombardia	pt	br	1		72
Carema	italie	italie	DOC	AOP	Piemonte	t	r	1		73
Carignano del Sulcis	italie	italie	DOC	AOP	Sardegna	dt	or	1		74
Carmignano	italie	italie	DOCG	AOP	Toscana	t	r	1		75
Carso / Carso - Kras	italie	italie	DOC	AOP	Friuli Venezia Giulia	t	br	1		76
Casauria	italie	italie	DOCG	AOP	Abruzzo	t	r	1		77
Casavecchia di Pontelatone	italie	italie	DOC	AOP	Campania	t	r	1		78
Casteggio	italie	italie	DOC	AOP	Lombardia	t	r	1		79
Castel del Monte	italie	italie	DOC	AOP	Puglia	ept	bor	1		80
Castel del Monte Bombino Nero	italie	italie	DOCG	AOP	Puglia	t	o	1		81
Castel del Monte Nero di Troia Riserva	italie	italie	DOCG	AOP	Puglia	t	r	1		82
Castel del Monte Rosso Riserva	italie	italie	DOCG	AOP	Puglia	t	r	1		83
Castel San Lorenzo	italie	italie	DOC	AOP	Campania	et	bor	1		84
Castelfranco Emilia	italie	italie	IGT	IGP	Emilia-Romagna	pt	b	1		435
Casteller	italie	italie	DOC	AOP	Trentino	t	r	1		85
Castelli di Jesi Verdicchio Riserva	italie	italie	DOCG	AOP	Marche	t	b	1		86
Castelli Romani	italie	italie	DOC	AOP	Lazio	pt	bor	1		87
Catalanesca del Monte Somma	italie	italie	IGT	IGP	Campania	dt	b	1		436
Cellatica	italie	italie	DOC	AOP	Lombardia	t	r	1		88
Cerasuolo d'Abruzzo	italie	italie	DOC	AOP	Abruzzo	t	o	1		89
Cerasuolo di Vittoria	italie	italie	DOCG	AOP	Sicilia	t	r	1		90
Cerveteri	italie	italie	DOC	AOP	Lazio	pt	bor	1		91
Cesanese del Piglio / Piglio	italie	italie	DOCG	AOP	Lazio	t	r	1		92
Cesanese di Affile / Affile	italie	italie	DOC	AOP	Lazio	t	r	1		93
Cesanese di Olevano Romano / Olevano Romano	italie	italie	DOC	AOP	Lazio	pt	r	1		94
Chianti	italie	italie	DOCG	AOP	Toscana	t	or	1		95
Chianti Classico	italie	italie	DOCG	AOP	Toscana	t	r	1		96
Cilento	italie	italie	DOC	AOP	Campania	t	bor	1		97
Cinque Terre / Cinque Terre Sciacchetrà	italie	italie	DOC	AOP	Liguria	dt	b	1		98
Circeo	italie	italie	DOC	AOP	Lazio	ept	bor	1		99
Cirò	italie	italie	DOC	AOP	Calabria	t	bor	1		100
Cirò Classico	italie	italie	DOCG	AOP	Calabria	t	r	1		101
Cisterna d'Asti	italie	italie	DOC	AOP	Piemonte	t	r	1		102
Civitella d'Agliano	italie	italie	IGT	IGP	Lazio	pt	bor	1		437
Colli Albani	italie	italie	DOC	AOP	Lazio	et	b	1		103
Colli Altotiberini	italie	italie	DOC	AOP	Umbria	et	br	1		104
Colli Berici	italie	italie	DOC	AOP	Veneto	et	bor	1		105
Colli Bolognesi	italie	italie	DOC	AOP	Emilia-Romagna	ept	b	1		106
Colli Bolognesi Pignoletto	italie	italie	DOCG	AOP	Emilia-Romagna	ept	b	1		107
Colli Cimini	italie	italie	IGT	IGP	Lazio	pt	bor	1		438
Colli d'Imola	italie	italie	DOC	AOP	Emilia-Romagna	pt	br	1		108
Colli del Limbara	italie	italie	IGT	IGP	Sardegna	pt	bor	1		439
Colli del Trasimeno / Trasimeno	italie	italie	DOC	AOP	Umbria	ept	br	1		109
Colli dell'Etruria Centrale	italie	italie	DOC	AOP	Toscana	t	bor	1		110
Colli della Sabina	italie	italie	DOC	AOP	Lazio	t	br	1		111
Colli della Toscana centrale	italie	italie	IGT	IGP	Toscana	pt	bor	1		440
Colli di Conegliano	italie	italie	DOCG	AOP	Veneto	t	br	1		112
Colli di Faenza	italie	italie	DOC	AOP	Emilia-Romagna	t	br	1		113
Colli di Luni	italie	italie	DOC	AOP	Liguria, Toscana	t	br	1		114
Colli di Parma	italie	italie	DOC	AOP	Emilia-Romagna	ept	bor	1		115
Colli di Salerno	italie	italie	IGT	IGP	Campania	dpt	bor	1		441
Colli di Scandiano e di Canossa	italie	italie	DOC	AOP	Emilia-Romagna	dept	bor	1		116
Colli Etruschi Viterbesi / Tuscia	italie	italie	DOC	AOP	Lazio	pt	bor	1		117
Colli Euganei	italie	italie	DOC	AOP	Veneto	ept	br	1		118
Colli Euganei Fior d'Arancio / Fior d'Arancio Colli Euganei	italie	italie	DOCG	AOP	Veneto	et	b	1		119
Colli Lanuvini	italie	italie	DOC	AOP	Lazio	et	br	1		120
Colli Maceratesi	italie	italie	DOC	AOP	Marche	et	br	1		121
Colli Martani	italie	italie	DOC	AOP	Umbria	et	br	1		122
Colli Orientali del Friuli Picolit	italie	italie	DOCG	AOP	Friuli Venezia Giulia	t	b	1		123
Colli Perugini	italie	italie	DOC	AOP	Umbria	et	br	1		124
Colli Pesaresi	italie	italie	DOC	AOP	Marche	et	bor	1		125
Colli Piacentini	italie	italie	DOC	AOP	Emilia-Romagna	dept	bor	1		126
Colli Romagna centrale	italie	italie	DOC	AOP	Emilia-Romagna	t	br	1		127
Colli Tortonesi	italie	italie	DOC	AOP	Piemonte	ept	bor	1		128
Colli Trevigiani	italie	italie	IGT	IGP	Veneto	pt	bor	1		442
Collina del Milanese	italie	italie	IGT	IGP	Lombardia	pt	bor	1		443
Collina Torinese	italie	italie	DOC	AOP	Piemonte	t	r	1		129
Colline del Genovesato	italie	italie	IGT	IGP	Liguria	dpt	bor	1		444
Colline di Levanto	italie	italie	DOC	AOP	Liguria	t	br	1		130
Colline Joniche Tarantine	italie	italie	DOC	AOP	Puglia	tv	bor	1		131
Colline Lucchesi	italie	italie	DOC	AOP	Toscana	t	bor	1		132
Colline Novaresi	italie	italie	DOC	AOP	Piemonte	t	bor	1		133
Colline Saluzzesi	italie	italie	DOC	AOP	Piemonte	et	or	1		134
Colline Savonesi	italie	italie	IGT	IGP	Liguria	dpt	bor	1		445
Colline Teramane Montepulciano d’Abruzzo	italie	italie	DOCG	AOP	Abruzzo	t	r	1		135
Collio Goriziano / Collio	italie	italie	DOC	AOP	Friuli Venezia Giulia	t	br	1		136
Conegliano Valdobbiadene - Prosecco / Valdobbiadene - Prosecco / Conegliano - Prosecco	italie	italie	DOCG	AOP	Veneto	ept	b	1		137
Conselvano	italie	italie	IGT	IGP	Veneto	pt	bor	1		446
Contea di Sclafani / Valledolmo-Contea di Sclafani	italie	italie	DOC	AOP	Sicilia	t	br	1		138
Contessa Entellina	italie	italie	DOC	AOP	Sicilia	dt	bor	1		139
Controguerra	italie	italie	DOC	AOP	Abruzzo	et	bor	1		140
Copertino	italie	italie	DOC	AOP	Puglia	t	or	1		141
Cori	italie	italie	DOC	AOP	Lazio	t	br	1		142
Cortese dell'Alto Monferrato	italie	italie	DOC	AOP	Piemonte	ept	b	1		143
Corti Benedettine del Padovano	italie	italie	DOC	AOP	Veneto	ept	bor	1		144
Cortona	italie	italie	DOC	AOP	Toscana	t	br	1		145
Costa d'Amalfi	italie	italie	DOC	AOP	Campania	det	bor	1		146
Costa Etrusco Romana	italie	italie	IGT	IGP	Lazio	t	br	1		447
Costa Toscana	italie	italie	IGT	IGP	Toscana	dpt	bor	1		448
Costa Viola	italie	italie	IGT	IGP	Calabria	t	bor	1		449
Coste della Sesia	italie	italie	DOC	AOP	Piemonte	t	bor	1		147
Curtefranca	italie	italie	DOC	AOP	Lombardia	t	r	1		148
Custoza	italie	italie	DOC	AOP	Veneto	et	b	1		149
Cònero	italie	italie	DOCG	AOP	Marche	t	r	1		150
Daunia	italie	italie	IGT	IGP	Puglia	dept	bor	1		450
Delia Nivolelli	italie	italie	DOC	AOP	Sicilia	et	br	1		151
dell'Emilia / Emilia	italie	italie	IGT	IGP	Emilia-Romagna	dept	bor	1		451
delle Venezie / Beneških okolišev	italie	italie	DOC	AOP	Friuli Venezia Giulia, Veneto, Trentino	ept	bo	1		152
Dogliani	italie	italie	DOCG	AOP	Piemonte	t	r	1		153
Dolcetto d'Acqui	italie	italie	DOC	AOP	Piemonte	t	r	1		154
Dolcetto d'Alba	italie	italie	DOC	AOP	Piemonte	t	r	1		155
Dolcetto d'Asti	italie	italie	DOC	AOP	Piemonte	t	r	1		156
Dolcetto di Diano d'Alba / Diano d'Alba	italie	italie	DOCG	AOP	Piemonte	t	r	1		157
Dolcetto di Ovada	italie	italie	DOC	AOP	Piemonte	t	r	1		158
Dolcetto di Ovada Superiore / Ovada	italie	italie	DOCG	AOP	Piemonte	t	r	1		159
Dugenta	italie	italie	IGT	IGP	Campania	t	bor	1		452
Elba	italie	italie	DOC	AOP	Toscana	et	bor	1		160
Elba Aleatico Passito / Aleatico Passito dell'Elba	italie	italie	DOCG	AOP	Toscana	t	r	1		161
Eloro	italie	italie	DOC	AOP	Sicilia	t	or	1		162
Emilia-Romagna	italie	italie	DOC	AOP	Emilia-Romagna	ept	b	1		163
Epomeo	italie	italie	IGT	IGP	Campania	dpt	bor	1		453
Erbaluce di Caluso / Caluso	italie	italie	DOCG	AOP	Piemonte	et	b	1		164
Erice	italie	italie	DOC	AOP	Sicilia	det	br	1		165
Esino	italie	italie	DOC	AOP	Marche	pt	br	1		166
Est! Est!! Est!!! di Montefiascone	italie	italie	DOC	AOP	Lazio	et	b	1		167
Etna	italie	italie	DOC	AOP	Sicilia	et	bor	1		168
Falanghina del Sannio	italie	italie	DOC	AOP	Campania	det	b	1		169
Falerio	italie	italie	DOC	AOP	Marche	t	b	1		170
Falerno del Massico	italie	italie	DOC	AOP	Campania	t	br	1		171
Fara	italie	italie	DOC	AOP	Piemonte	t	r	1		172
Faro	italie	italie	DOC	AOP	Sicilia	t	r	1		173
Fiano di Avellino	italie	italie	DOCG	AOP	Campania	et	b	1		174
Fontanarossa di Cerda	italie	italie	IGT	IGP	Sicilia	pt	bor	1		454
Forlì	italie	italie	IGT	IGP	Emilia-Romagna	ept	bor	1		455
Fortana del Taro	italie	italie	IGT	IGP	Emilia-Romagna	pt	r	1		456
Franciacorta	italie	italie	DOCG	AOP	Lombardia	e	bo	1		175
Frascati	italie	italie	DOC	AOP	Lazio	et	b	1		176
Frascati Superiore	italie	italie	DOCG	AOP	Lazio	t	b	1		177
Freisa d'Asti	italie	italie	DOC	AOP	Piemonte	ept	r	1		178
Freisa di Chieri	italie	italie	DOC	AOP	Piemonte	ept	r	1		179
Friuli / Friuli Venezia Giulia / Furlanija / Furlanija Julijska krajina	italie	italie	DOC	AOP	Friuli Venezia Giulia	et	br	1		180
Friuli Annia	italie	italie	DOC	AOP	Friuli Venezia Giulia	ept	bor	1		181
Friuli Aquileia	italie	italie	DOC	AOP	Friuli Venezia Giulia	ept	bor	1		182
Friuli Colli Orientali	italie	italie	DOC	AOP	Friuli Venezia Giulia	t	br	1		183
Friuli Grave	italie	italie	DOC	AOP	Friuli Venezia Giulia	ept	bor	1		184
Friuli Isonzo / Isonzo del Friuli	italie	italie	DOC	AOP	Friuli Venezia Giulia	ept	bor	1		185
Friuli Latisana	italie	italie	DOC	AOP	Friuli Venezia Giulia	ept	bor	1		186
Frusinate / del Frusinate	italie	italie	IGT	IGP	Lazio	pt	bor	1		457
Gabiano	italie	italie	DOC	AOP	Piemonte	t	r	1		187
Galatina	italie	italie	DOC	AOP	Puglia	pt	bor	1		188
Galluccio	italie	italie	DOC	AOP	Campania	t	bor	1		189
Gambellara	italie	italie	DOC	AOP	Veneto	et	b	1		190
Garda	italie	italie	DOC	AOP	Lombardia, Veneto	ept	bor	1		191
Garda Colli Mantovani	italie	italie	DOC	AOP	Lombardia	t	bor	1		192
Gattinara	italie	italie	DOCG	AOP	Piemonte	t	r	1		193
Gavi / Cortese di Gavi	italie	italie	DOCG	AOP	Piemonte	ept	b	1		194
Genazzano	italie	italie	DOC	AOP	Lazio	t	br	1		195
Ghemme	italie	italie	DOCG	AOP	Piemonte	t	r	1		196
Gioia del Colle	italie	italie	DOC	AOP	Puglia	t	bor	1		197
Girò di Cagliari	italie	italie	DOC	AOP	Sardegna	tv	r	1		198
Grance Senesi	italie	italie	DOC	AOP	Toscana	t	br	1		199
Gravina	italie	italie	DOC	AOP	Puglia	et	bor	1		200
Greco di Bianco	italie	italie	DOC	AOP	Calabria	t	b	1		201
Greco di Tufo	italie	italie	DOCG	AOP	Campania	et	b	1		202
Grignolino d'Asti	italie	italie	DOC	AOP	Piemonte	t	r	1		203
Grignolino del Monferrato Casalese	italie	italie	DOC	AOP	Piemonte	et	or	1		204
Grottino di Roccanova	italie	italie	DOC	AOP	Basilicata	t	bor	1		205
Gutturnio	italie	italie	DOC	AOP	Emilia-Romagna	pt	r	1		206
I Terreni di Sanseverino	italie	italie	DOC	AOP	Marche	t	r	1		207
Irpinia	italie	italie	DOC	AOP	Campania	detv	bor	1		208
Ischia	italie	italie	DOC	AOP	Campania	det	br	1		209
Isola dei Nuraghi	italie	italie	IGT	IGP	Sardegna	dept	bor	1		458
Lacrima di Morro / Lacrima di Morro d'Alba	italie	italie	DOC	AOP	Marche	t	r	1		210
Lago di Caldaro / Kalterersee / Caldaro / Kalterer	italie	italie	DOC	AOP	Alto Adige, Trentino	t	r	1		211
Lago di Corbara	italie	italie	DOC	AOP	Umbria	t	br	1		212
Lambrusco di Sorbara	italie	italie	DOC	AOP	Emilia-Romagna	ep	bor	1		213
Lambrusco Grasparossa di Castelvetro	italie	italie	DOC	AOP	Emilia-Romagna	ep	or	1		214
Lambrusco Mantovano	italie	italie	DOC	AOP	Lombardia	pt	or	1		215
Lambrusco Salamino di Santa Croce	italie	italie	DOC	AOP	Emilia-Romagna	ep	or	1		216
Lamezia	italie	italie	DOC	AOP	Calabria	et	bor	1		217
Langhe	italie	italie	DOC	AOP	Piemonte	pt	bor	1		218
Lazio	italie	italie	IGT	IGP	Lazio	ept	bor	1		459
Lessini Durello / Durello Lessini	italie	italie	DOC	AOP	Veneto	e	b	1		219
Lessona	italie	italie	DOC	AOP	Piemonte	t	r	1		220
Leverano	italie	italie	DOC	AOP	Puglia	t	bor	1		221
Liguria di Levante	italie	italie	IGT	IGP	Liguria	dpt	bor	1		460
Lipuda	italie	italie	IGT	IGP	Calabria	pt	bor	1		461
Lison	italie	italie	DOCG	AOP	Friuli Venezia Giulia, Veneto	t	b	1		222
Lison-Pramaggiore	italie	italie	DOC	AOP	Friuli Venezia Giulia, Veneto	et	br	1		223
Lizzano	italie	italie	DOC	AOP	Puglia	ept	bor	1		224
Loazzolo	italie	italie	DOC	AOP	Piemonte	t	b	1		225
Locorotondo	italie	italie	DOC	AOP	Puglia	et	b	1		226
Locride	italie	italie	IGT	IGP	Calabria	t	bor	1		462
Lugana	italie	italie	DOC	AOP	Lombardia, Veneto	et	b	1		227
Malvasia delle Lipari	italie	italie	DOC	AOP	Sicilia	dtv	b	1		228
Malvasia di Bosa	italie	italie	DOC	AOP	Sardegna	det	b	1		229
Malvasia di Casorzo d'Asti / Malvasia di Casorzo / Casorzo	italie	italie	DOC	AOP	Piemonte	et	or	1		230
Malvasia di Castelnuovo Don Bosco	italie	italie	DOC	AOP	Piemonte	et	or	1		231
Mamertino / Mamertino di Milazzo	italie	italie	DOC	AOP	Sicilia	t	br	1		232
Mandrolisai	italie	italie	DOC	AOP	Sardegna	t	or	1		233
Marca Trevigiana	italie	italie	IGT	IGP	Veneto	pt	bor	1		463
Marche	italie	italie	IGT	IGP	Marche	dept	bor	1		464
Maremma toscana	italie	italie	DOC	AOP	Toscana	et	bor	1		234
Marino	italie	italie	DOC	AOP	Lazio	ept	b	1		235
Marmilla	italie	italie	IGT	IGP	Sardegna	pt	bor	1		465
Marsala	italie	italie	DOC	AOP	Sicilia	v	br	1		236
Martina / Martina Franca	italie	italie	DOC	AOP	Puglia	et	b	1		237
Matera	italie	italie	DOC	AOP	Basilicata	et	bor	1		238
Matino	italie	italie	DOC	AOP	Puglia	t	or	1		239
Melissa	italie	italie	DOC	AOP	Calabria	t	bor	1		240
Menfi	italie	italie	DOC	AOP	Sicilia	det	bor	1		241
Merlara	italie	italie	DOC	AOP	Veneto	pt	br	1		242
Mitterberg	italie	italie	IGT	IGP	Alto Adige	dpt	bor	1		466
Modena / di Modena	italie	italie	DOC	AOP	Emilia-Romagna	ep	bor	1		243
Molise / del Molise	italie	italie	DOC	AOP	Molise	ept	bor	1		244
Monferrato	italie	italie	DOC	AOP	Piemonte	t	bor	1		245
Monica di Sardegna	italie	italie	DOC	AOP	Sardegna	pt	r	1		246
Monreale	italie	italie	DOC	AOP	Sicilia	t	bor	1		247
Montecarlo	italie	italie	DOC	AOP	Toscana	t	bor	1		248
Montecastelli	italie	italie	IGT	IGP	Toscana	t	br	1		467
Montecompatri Colonna / Montecompatri / Colonna	italie	italie	DOC	AOP	Lazio	pt	b	1		249
Montecucco	italie	italie	DOC	AOP	Toscana	t	bor	1		250
Montecucco Sangiovese	italie	italie	DOCG	AOP	Toscana	t	r	1		251
Montefalco	italie	italie	DOC	AOP	Umbria	t	br	1		252
Montefalco Sagrantino	italie	italie	DOCG	AOP	Umbria	t	r	1		253
Montello Rosso / Montello	italie	italie	DOCG	AOP	Veneto	t	r	1		254
Montenetto di Brescia	italie	italie	IGT	IGP	Lombardia	pt	br	1		468
Montepulciano d'Abruzzo	italie	italie	DOC	AOP	Abruzzo	t	r	1		255
Monteregio di Massa Marittima	italie	italie	DOC	AOP	Toscana	t	bor	1		256
Montescudaio	italie	italie	DOC	AOP	Toscana	t	br	1		257
Monti Lessini	italie	italie	DOC	AOP	Veneto	et	br	1		258
Morellino di Scansano	italie	italie	DOCG	AOP	Toscana	t	r	1		259
Moscadello di Montalcino	italie	italie	DOC	AOP	Toscana	pt	b	1		260
Moscato di Sardegna	italie	italie	DOC	AOP	Sardegna	det	b	1		261
Moscato di Sorso / Moscato di Sennori / Moscato di Sorso - Sennori	italie	italie	DOC	AOP	Sardegna	detv	b	1		262
Moscato di Trani	italie	italie	DOC	AOP	Puglia	tv	b	1		263
Murgia	italie	italie	IGT	IGP	Puglia	dept	bor	1		469
Nardò	italie	italie	DOC	AOP	Puglia	t	or	1		264
Narni	italie	italie	IGT	IGP	Umbria	pt	br	1		470
Nasco di Cagliari	italie	italie	DOC	AOP	Sardegna	tv	b	1		265
Nebbiolo d'Alba	italie	italie	DOC	AOP	Piemonte	et	or	1		266
Negroamaro di Terra d'Otranto	italie	italie	DOC	AOP	Puglia	ept	or	1		267
Nettuno	italie	italie	DOC	AOP	Lazio	pt	bor	1		268
Nizza	italie	italie	DOCG	AOP	Piemonte	t	r	1		269
Noto	italie	italie	DOC	AOP	Sicilia	detv	br	1		270
Nuragus di Cagliari	italie	italie	DOC	AOP	Sardegna	pt	b	1		271
Nurra	italie	italie	IGT	IGP	Sardegna	pt	bor	1		471
Offida	italie	italie	DOCG	AOP	Marche	t	br	1		272
Ogliastra	italie	italie	IGT	IGP	Sardegna	pt	bor	1		472
Oltrepò Pavese	italie	italie	DOC	AOP	Lombardia	deptv	bor	1		273
Oltrepò Pavese metodo classico	italie	italie	DOCG	AOP	Lombardia	e	bo	1		274
Oltrepò Pavese Pinot grigio	italie	italie	DOC	AOP	Lombardia	pt	b	1		275
Orcia	italie	italie	DOC	AOP	Toscana	t	bor	1		276
Orta Nova	italie	italie	DOC	AOP	Puglia	t	or	1		277
Ortona	italie	italie	DOC	AOP	Abruzzo	t	br	1		278
Ortrugo dei Colli Piacentini / Ortrugo – Colli Piacentini	italie	italie	DOC	AOP	Emilia-Romagna	ept	b	1		279
Orvieto	italie	italie	DOC	AOP	Lazio, Umbria	t	b	1		280
Osco / Terre degli Osci	italie	italie	IGT	IGP	Molise	pt	bor	1		473
Ostuni	italie	italie	DOC	AOP	Puglia	t	br	1		281
Paestum	italie	italie	IGT	IGP	Campania	dpt	bor	1		474
Palizzi	italie	italie	IGT	IGP	Calabria	t	or	1		475
Pantelleria	italie	italie	DOC	AOP	Sicilia	deptv	b	1		282
Parrina	italie	italie	DOC	AOP	Toscana	t	bor	1		283
Parteolla	italie	italie	IGT	IGP	Sardegna	pt	bor	1		476
Pellaro	italie	italie	IGT	IGP	Calabria	t	or	1		477
Penisola Sorrentina	italie	italie	DOC	AOP	Campania	pt	br	1		284
Pentro di Isernia / Pentro	italie	italie	DOC	AOP	Molise	t	bor	1		285
Pergola	italie	italie	DOC	AOP	Marche	dept	or	1		286
Piave	italie	italie	DOC	AOP	Veneto	t	br	1		287
Piave Malanotte / Malanotte del Piave	italie	italie	DOCG	AOP	Veneto	t	r	1		288
Piemonte	italie	italie	DOC	AOP	Piemonte	dept	bor	1		289
Pinerolese	italie	italie	DOC	AOP	Piemonte	t	bor	1		290
Pinot nero dell'Oltrepò Pavese	italie	italie	DOC	AOP	Lombardia	t	r	1		291
Planargia	italie	italie	IGT	IGP	Sardegna	pt	bor	1		478
Pomino	italie	italie	DOC	AOP	Toscana	et	bor	1		292
Pompeiano	italie	italie	IGT	IGP	Campania	pt	bor	1		479
Pornassio / Ormeasco di Pornassio	italie	italie	DOC	AOP	Liguria	dtv	or	1		293
Portofino / Golfo del Tigullio - Portofino	italie	italie	DOC	AOP	Liguria	dept	bor	1		294
Primitivo di Manduria	italie	italie	DOC	AOP	Puglia	t	r	1		295
Primitivo di Manduria Dolce Naturale	italie	italie	DOCG	AOP	Puglia	t	r	1		296
Prosecco	italie	italie	DOC	AOP	Friuli Venezia Giulia, Veneto	ept	bo	1		297
Provincia di Mantova	italie	italie	IGT	IGP	Lombardia	pt	bor	1		480
Provincia di Nuoro	italie	italie	IGT	IGP	Sardegna	pt	bor	1		481
Provincia di Pavia	italie	italie	IGT	IGP	Lombardia	dpt	bor	1		482
Puglia	italie	italie	IGT	IGP	Puglia	dept	bor	1		483
Quistello	italie	italie	IGT	IGP	Lombardia	pt	bor	1		484
Ramandolo	italie	italie	DOCG	AOP	Friuli Venezia Giulia	t	b	1		298
Ravenna	italie	italie	IGT	IGP	Emilia-Romagna	ept	bor	1		485
Recioto della Valpolicella	italie	italie	DOCG	AOP	Veneto	t	r	1		299
Recioto di Gambellara	italie	italie	DOCG	AOP	Veneto	et	b	1		300
Recioto di Soave	italie	italie	DOCG	AOP	Veneto	et	b	1		301
Reggiano	italie	italie	DOC	AOP	Emilia-Romagna	ept	bor	1		302
Reno	italie	italie	DOC	AOP	Emilia-Romagna	ept		0		303
Riesi	italie	italie	DOC	AOP	Sicilia	det	bor	1		304
Rimini	italie	italie	DOC	AOP	Emilia-Romagna	dt	br	1		305
Riviera del Brenta	italie	italie	DOC	AOP	Veneto	ept	bor	1		306
Riviera del Garda Classico	italie	italie	DOC	AOP	Lombardia	et	bor	1		307
Riviera ligure di Ponente	italie	italie	DOC	AOP	Liguria	dpt	br	1		308
Roccamonfina	italie	italie	IGT	IGP	Campania	pt	bor	1		486
Roero	italie	italie	DOCG	AOP	Piemonte	et	br	1		309
Roma	italie	italie	DOC	AOP	Lazio	et	bor	1		310
Romagna	italie	italie	DOC	AOP	Emilia-Romagna	ept	bor	1		311
Romagna Albana	italie	italie	DOCG	AOP	Emilia-Romagna	dt	b	1		312
Romangia	italie	italie	IGT	IGP	Sardegna	dpt	bor	1		487
Ronchi di Brescia	italie	italie	IGT	IGP	Lombardia	pt	br	1		488
Ronchi Varesini	italie	italie	IGT	IGP	Lombardia	pt	bor	1		489
Rosazzo	italie	italie	DOCG	AOP	Friuli Venezia Giulia	t	b	1		313
Rossese di Dolceacqua / Dolceacqua	italie	italie	DOC	AOP	Liguria	t	r	1		314
Rosso Cònero	italie	italie	DOC	AOP	Marche	t	r	1		315
Rosso di Cerignola	italie	italie	DOC	AOP	Puglia	t	r	1		316
Rosso di Montalcino	italie	italie	DOC	AOP	Toscana	t	r	1		317
Rosso di Montepulciano	italie	italie	DOC	AOP	Toscana	t	r	1		318
Rosso Orvietano / Orvietano Rosso	italie	italie	DOC	AOP	Umbria	t	r	1		319
Rosso Piceno / Piceno	italie	italie	DOC	AOP	Marche	t	r	1		320
Rotae	italie	italie	IGT	IGP	Molise	pt	bor	1		490
Rubicone	italie	italie	IGT	IGP	Emilia-Romagna	ept	bor	1		491
Rubino di Cantavenna	italie	italie	DOC	AOP	Piemonte	t	r	1		321
Ruchè di Castagnole Monferrato	italie	italie	DOCG	AOP	Piemonte	t	r	1		322
S. Anna di Isola Capo Rizzuto	italie	italie	DOC	AOP	Calabria	t	or	1		323
Sabbioneta	italie	italie	IGT	IGP	Lombardia	pt	bor	1		492
Salaparuta	italie	italie	DOC	AOP	Sicilia	t	br	1		324
Salento	italie	italie	IGT	IGP	Puglia	dept	bor	1		493
Salice Salentino	italie	italie	DOC	AOP	Puglia	eptv	bor	1		325
Salina	italie	italie	IGT	IGP	Sicilia	pt	bor	1		494
Sambuca di Sicilia	italie	italie	DOC	AOP	Sicilia	dt	bor	1		326
San Colombano al Lambro / San Colombano	italie	italie	DOC	AOP	Lombardia	pt	br	1		327
San Gimignano	italie	italie	DOC	AOP	Toscana	t	bor	1		328
San Ginesio	italie	italie	DOC	AOP	Marche	et	r	1		329
San Martino della Battaglia	italie	italie	DOC	AOP	Lombardia, Veneto	tv	b	1		330
San Severo	italie	italie	DOC	AOP	Puglia	ept	bor	1		331
San Torpè	italie	italie	DOC	AOP	Toscana	t	bo	1		332
Sangue di Giuda / Sangue di Giuda dell'Oltrepò Pavese	italie	italie	DOC	AOP	Lombardia	ept	r	1		333
Sannio	italie	italie	DOC	AOP	Campania	dept	bor	1		334
Sant'Antimo	italie	italie	DOC	AOP	Toscana	t	br	1		335
Santa Margherita di Belice	italie	italie	DOC	AOP	Sicilia	t	br	1		336
Sardegna Semidano	italie	italie	DOC	AOP	Sardegna	det	b	1		337
Savuto	italie	italie	DOC	AOP	Calabria	t	bor	1		338
Scanzo / Moscato di Scanzo	italie	italie	DOCG	AOP	Lombardia	dt	r	1		339
Scavigna	italie	italie	DOC	AOP	Calabria	t	bor	1		340
Sciacca	italie	italie	DOC	AOP	Sicilia	t	bor	1		341
Scilla	italie	italie	IGT	IGP	Calabria	t	or	1		495
Sebino	italie	italie	IGT	IGP	Lombardia	t	br	1		496
Serrapetrona	italie	italie	DOC	AOP	Marche	t	r	1		342
Sforzato di Valtellina / Sfursat di Valtellina	italie	italie	DOCG	AOP	Lombardia	t	r	1		343
Sibiola	italie	italie	IGT	IGP	Sardegna	pt	bor	1		497
Sicilia	italie	italie	DOC	AOP	Sicilia	det	bor	1		344
Siracusa	italie	italie	DOC	AOP	Sicilia	et	br	1		345
Sizzano	italie	italie	DOC	AOP	Piemonte	t	r	1		346
Soave	italie	italie	DOC	AOP	Veneto	et	b	1		347
Soave Superiore	italie	italie	DOCG	AOP	Veneto	t	b	1		348
Sovana	italie	italie	DOC	AOP	Toscana	t	or	1		349
Spello	italie	italie	IGT	IGP	Umbria	t	br	1		498
Spoleto	italie	italie	DOC	AOP	Umbria	et	b	1		350
Squinzano	italie	italie	DOC	AOP	Puglia	et	bor	1		351
Strevi	italie	italie	DOC	AOP	Piemonte	t	b	1		352
Suvereto	italie	italie	DOCG	AOP	Toscana	t	r	1		353
Tarantino	italie	italie	IGT	IGP	Puglia	dpt	bor	1		499
Tarquinia	italie	italie	DOC	AOP	Lazio	pt	bor	1		354
Taurasi	italie	italie	DOCG	AOP	Campania	t	r	1		355
Tavoliere delle Puglie / Tavoliere	italie	italie	DOC	AOP	Puglia	t	or	1		356
Teroldego Rotaliano	italie	italie	DOC	AOP	Trentino	t	or	1		357
Terra d'Otranto	italie	italie	DOC	AOP	Puglia	ept	bor	1		358
Terracina / Moscato di Terracina	italie	italie	DOC	AOP	Lazio	det	b	1		359
Terratico di Bibbona	italie	italie	DOC	AOP	Toscana	t	bor	1		360
Terrazze dell'Imperiese	italie	italie	IGT	IGP	Liguria	dpt	bor	1		500
Terre Abruzzesi / Terre d'Abruzzo	italie	italie	IGT	IGP	Abruzzo	dpt	bor	1		501
Terre Alfieri	italie	italie	DOCG	AOP	Piemonte	t	br	1		361
Terre Aquilane / Terre de L'Aquila	italie	italie	IGT	IGP	Abruzzo	dpt	bor	1		502
Terre del Colleoni / Colleoni	italie	italie	DOC	AOP	Lombardia	dept	bor	1		362
Terre del Volturno	italie	italie	IGT	IGP	Campania	pt	bor	1		503
Terre dell'Alta Val d'Agri	italie	italie	DOC	AOP	Basilicata	t	or	1		363
Terre di Casole	italie	italie	DOC	AOP	Toscana	t	br	1		364
Terre di Cosenza	italie	italie	DOC	AOP	Calabria	et	bor	1		365
Terre di Offida	italie	italie	DOC	AOP	Marche	et	b	1		366
Terre di Pisa	italie	italie	DOC	AOP	Toscana	t	bor	1		367
Terre di Veleja	italie	italie	IGT	IGP	Emilia-Romagna	pt	bor	1		504
Terre Lariane	italie	italie	IGT	IGP	Lombardia	pt	bor	1		505
Terre Siciliane	italie	italie	IGT	IGP	Sicilia	eptv	bor	1		506
Terre Tollesi / Tullum	italie	italie	DOCG	AOP	Abruzzo	t	br	1		368
Tharros	italie	italie	IGT	IGP	Sardegna	pt	bor	1		507
Tintilia del Molise	italie	italie	DOC	AOP	Molise	t	or	1		369
Todi	italie	italie	DOC	AOP	Umbria	t	br	1		370
Torgiano	italie	italie	DOC	AOP	Umbria	et	bor	1		371
Torgiano Rosso Riserva	italie	italie	DOCG	AOP	Umbria	t	r	1		372
Toscano / Toscana	italie	italie	IGT	IGP	Toscana	dpt	bor	1		508
Trebbiano d'Abruzzo	italie	italie	DOC	AOP	Abruzzo	t	b	1		373
Trentino	italie	italie	DOC	AOP	Trentino	dtv	bor	1		374
Trento	italie	italie	DOC	AOP	Trentino	e	bo	1		375
Trevenezie / Tri Benečije	italie	italie	IGT	IGP	Friuli Venezia Giulia, Veneto, Trentino	pt	bor	1		509
Trexenta	italie	italie	IGT	IGP	Sardegna	pt	bor	1		510
Umbria	italie	italie	IGT	IGP	Umbria	pt	br	1		511
Val d'Arbia	italie	italie	DOC	AOP	Toscana	t	bor	1		376
Val d'Arno di Sopra / Valdarno di Sopra	italie	italie	DOC	AOP	Toscana	et	bor	1		377
Val di Cornia	italie	italie	DOC	AOP	Toscana	t	bor	1		378
Val di Cornia Rosso / Rosso della Val di Cornia	italie	italie	DOCG	AOP	Toscana	t	r	1		379
Val di Magra	italie	italie	IGT	IGP	Toscana	t	bor	1		512
Val di Neto	italie	italie	IGT	IGP	Calabria	pt	bor	1		513
Val Polcèvera	italie	italie	DOC	AOP	Liguria	dept	bor	1		380
Val Tidone	italie	italie	IGT	IGP	Emilia-Romagna	pt	br	1		514
Valcalepio	italie	italie	DOC	AOP	Lombardia	dt	br	1		381
Valcamonica	italie	italie	IGT	IGP	Lombardia	t	br	1		515
Valdadige / Etschtaler	italie	italie	DOC	AOP	Alto Adige, Trentino, Veneto	pt	bor	1		382
Valdadige Terradeiforti / Terradeiforti	italie	italie	DOC	AOP	Veneto, Trentino	t	br	1		383
Valdamato	italie	italie	IGT	IGP	Calabria	ept	bor	1		516
Valdichiana toscana	italie	italie	DOC	AOP	Toscana	ept	bor	1		384
Valdinievole	italie	italie	DOC	AOP	Toscana	t	br	1		385
Vallagarina	italie	italie	IGT	IGP	Trento	ept	bor	1		517
Valle Belice	italie	italie	IGT	IGP	Sicilia	pt	bor	1		518
Valle d'Aosta / Vallée d'Aoste	italie	italie	DOC	AOP	Valle d'Aosta	t	bor	1		386
Valle d'Itria	italie	italie	IGT	IGP	Puglia	dept	bor	1		519
Valle del Tirso	italie	italie	IGT	IGP	Sardegna	pt	bor	1		520
Valli di Porto Pino	italie	italie	IGT	IGP	Sardegna	pt	bor	1		521
Valli Ossolane	italie	italie	DOC	AOP	Piemonte	t	br	1		387
Valpolicella	italie	italie	DOC	AOP	Veneto	t	r	1		388
Valpolicella Ripasso	italie	italie	DOC	AOP	Veneto	t	r	1		389
Valsusa	italie	italie	DOC	AOP	Piemonte	t	br	1		390
Valtellina rosso / Rosso di Valtellina	italie	italie	DOC	AOP	Lombardia	t	r	1		391
Valtellina Superiore	italie	italie	DOCG	AOP	Lombardia	t	r	1		392
Velletri	italie	italie	DOC	AOP	Lazio	et	br	1		393
Veneto	italie	italie	IGT	IGP	Veneto	pt	bor	1		522
Veneto Orientale	italie	italie	IGT	IGP	Veneto	pt	bor	1		523
Venezia	italie	italie	DOC	AOP	Veneto	ept	bor	1		394
Venezia Giulia	italie	italie	IGT	IGP	Friuli Venezia Giulia	pt	bor	1		524
Verdicchio dei Castelli di Jesi	italie	italie	DOC	AOP	Marche	et	b	1		395
Verdicchio di Matelica	italie	italie	DOC	AOP	Marche	et	b	1		396
Verdicchio di Matelica Riserva	italie	italie	DOCG	AOP	Marche	t	b	1		397
Verduno Pelaverga / Verduno	italie	italie	DOC	AOP	Piemonte	t	r	1		398
Vermentino di Gallura	italie	italie	DOCG	AOP	Sardegna	ept	b	1		399
Vermentino di Sardegna	italie	italie	DOC	AOP	Sardegna	ept	b	1		400
Vernaccia di Oristano	italie	italie	DOC	AOP	Sardegna	tv	b	1		401
Vernaccia di San Gimignano	italie	italie	DOCG	AOP	Toscana	t	b	1		402
Vernaccia di Serrapetrona	italie	italie	DOCG	AOP	Marche	e	r	1		403
Verona / Veronese / Provincia di Verona	italie	italie	IGT	IGP	Veneto	pt	bor	1		525
Vesuvio	italie	italie	DOC	AOP	Campania	etv	bor	1		404
Vicenza	italie	italie	DOC	AOP	Veneto	ept	bor	1		405
Vignanello	italie	italie	DOC	AOP	Lazio	et	br	1		406
Vigneti della Serenissima / Serenissima	italie	italie	DOC	AOP	Veneto	e	or	1		407
Vigneti delle Dolomiti / Weinberg Dolomiten	italie	italie	IGT	IGP	Alto Adige, Trentino, Veneto	dept	bor	1		526
Villamagna	italie	italie	DOC	AOP	Abruzzo	t	r	1		408
Vin Santo del Chianti	italie	italie	DOC	AOP	Toscana	t	bo	1		409
Vin Santo del Chianti Classico	italie	italie	DOC	AOP	Toscana	t	b	1		410
Vin Santo di Carmignano	italie	italie	DOC	AOP	Toscana	t	bo	1		411
Vin Santo di Montepulciano	italie	italie	DOC	AOP	Toscana	t	b	1		412
Vino Nobile di Montepulciano	italie	italie	DOCG	AOP	Toscana	t	r	1		413
Vittoria	italie	italie	DOC	AOP	Sicilia	t	br	1		414
Zagarolo	italie	italie	DOC	AOP	Lazio	t	b	1		415
Arbois	jura_savoie	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	dst	bor	1		0
Bugey	jura_savoie	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	aept	bor	1		0
Château-Chalon	jura_savoie	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	s	b	1		0
Coteaux de l'Ain	jura_savoie	france	IGP	IGP	Bourgogne (Jura, Savoie, Bugey)	et	bor	1		0
Crémant du Jura	jura_savoie	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	e	bo	1		0
Côtes du Jura	jura_savoie	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	dst	bor	1		0
Franche-Comté	jura_savoie	france	IGP	IGP	Bourgogne (Jura, Savoie, Bugey)	et	bor	1		0
Isère	jura_savoie	france	IGP	IGP	Bourgogne (Jura, Savoie, Bugey)	dt	bor	1		0
L'Etoile	jura_savoie	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	dst	b	1		0
Macvin du Jura	jura_savoie	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	v	bor	1		0
Roussette de Savoie	jura_savoie	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	b	1		0
Roussette du Bugey	jura_savoie	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	b	1		0
Seyssel	jura_savoie	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	et	b	1		0
Vin de Savoie / Savoie	jura_savoie	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	et	bor	1		0
Vin des Allobroges	jura_savoie	france	IGP	IGP	Bourgogne (Jura, Savoie, Bugey)	det	bor	1		0
Aude	languedoc	france	IGP	IGP	Languedoc-Roussillon	t	bor	1		0
Banyuls	languedoc	france	AOP	AOP	Vins doux naturels	v	bor	1		0
Banyuls grand cru	languedoc	france	AOP	AOP	Vins doux naturels	v	r	1		0
Boutenac	languedoc	france	AOP	AOP	Languedoc-Roussillon	t	r	1		0
Cabardès	languedoc	france	AOP	AOP	Languedoc-Roussillon	t	or	1		0
Cité de Carcassonne	languedoc	france	IGP	IGP	Languedoc-Roussillon	t	bor	1	annulee	0
Clairette de Bellegarde	languedoc	france	AOP	AOP	Languedoc-Roussillon	t	b	1		0
Clairette du Languedoc	languedoc	france	AOP	AOP	Languedoc-Roussillon	tv	b	1		0
Collioure	languedoc	france	AOP	AOP	Languedoc-Roussillon	t	bor	1		0
Corbières	languedoc	france	AOP	AOP	Languedoc-Roussillon	t	bor	1		0
Coteaux d'Ensérune	languedoc	france	IGP	IGP	Languedoc-Roussillon	t	bor	1		0
Coteaux de Béziers	languedoc	france	IGP	IGP	Languedoc-Roussillon	t	bor	1		0
Coteaux de Narbonne	languedoc	france	IGP	IGP	Languedoc-Roussillon	t	bor	1	annulee	0
Coteaux de Peyriac	languedoc	france	IGP	IGP	Languedoc-Roussillon	t	bor	1		0
Coteaux du Pont du Gard	languedoc	france	IGP	IGP	Languedoc-Roussillon	dt	bor	1		0
Crémant de Limoux	languedoc	france	AOP	AOP	Languedoc-Roussillon	e	bo	1		0
Cévennes	languedoc	france	IGP	IGP	Languedoc-Roussillon	dt	bor	1		0
Côte Vermeille	languedoc	france	IGP	IGP	Languedoc-Roussillon	dt	bor	1		0
Côtes Catalanes	languedoc	france	IGP	IGP	Languedoc-Roussillon	t	bor	1		0
Côtes de Thau	languedoc	france	IGP	IGP	Languedoc-Roussillon	t	bor	1		0
Côtes de Thongue	languedoc	france	IGP	IGP	Languedoc-Roussillon	dt	bor	1		0
Côtes du Roussillon	languedoc	france	AOP	AOP	Languedoc-Roussillon	t	bor	1		0
Côtes du Roussillon Villages	languedoc	france	AOP	AOP	Languedoc-Roussillon	t	r	1		0
Faugères	languedoc	france	AOP	AOP	Languedoc-Roussillon	t	bor	1		0
Fitou	languedoc	france	AOP	AOP	Languedoc-Roussillon	t	r	1		0
Gard	languedoc	france	IGP	IGP	Languedoc-Roussillon	t	bor	1		0
Grand Roussillon	languedoc	france	AOP	AOP	Vins doux naturels	v	bor	1		0
Grés de Montpellier	languedoc	france	AOP	AOP	Languedoc-Roussillon	t	r	1	demande	0
Haute Vallée de l'Aude	languedoc	france	IGP	IGP	Languedoc-Roussillon	t	bor	1		0
Haute Vallée de l'Orb	languedoc	france	IGP	IGP	Languedoc-Roussillon	dt	bor	1		0
La Clape	languedoc	france	AOP	AOP	Languedoc-Roussillon	t	br	1		0
La Livinière	languedoc	france	AOP	AOP	Languedoc-Roussillon	t	r	1		0
Languedoc	languedoc	france	AOP	AOP	Languedoc-Roussillon	t	bor	1		0
Le Pays Cathare	languedoc	france	IGP	IGP	Languedoc-Roussillon	t	bor	1		0
Limoux	languedoc	france	AOP	AOP	Languedoc-Roussillon	aet	br	1		0
Malepère	languedoc	france	AOP	AOP	Languedoc-Roussillon	t	or	1		0
Maury	languedoc	france	AOP	AOP	Languedoc-Roussillon	tv	br	1		0
Minervois	languedoc	france	AOP	AOP	Languedoc-Roussillon	t	bor	1		0
Muscat de Frontignan / Frontignan / Vin de Frontignan	languedoc	france	AOP	AOP	Vins doux naturels	v	br	1		0
Muscat de Lunel	languedoc	france	AOP	AOP	Vins doux naturels	v	b	1		0
Muscat de Mireval	languedoc	france	AOP	AOP	Vins doux naturels	v	b	1		0
Muscat de Rivesaltes	languedoc	france	AOP	AOP	Vins doux naturels	v	b	1		0
Muscat de Saint-Jean-de-Minervois	languedoc	france	AOP	AOP	Vins doux naturels	v	b	1		0
Pays d'Hérault	languedoc	france	IGP	IGP	Languedoc-Roussillon	t	bor	1		0
Pays d'Oc	languedoc	france	IGP	IGP	Languedoc-Roussillon	dt	bor	0		0
Pic Saint-Loup	languedoc	france	AOP	AOP	Languedoc-Roussillon	t	or	1		0
Picpoul de Pinet	languedoc	france	AOP	AOP	Languedoc-Roussillon	t	b	1		0
Rivesaltes	languedoc	france	AOP	AOP	Vins doux naturels	v	bor	1		0
Sable de Camargue	languedoc	france	AOP	AOP	Languedoc-Roussillon	t	o	1		0
Saint-Chinian	languedoc	france	AOP	AOP	Languedoc-Roussillon	t	bor	1		0
Saint-Guilhem-le-Désert	languedoc	france	IGP	IGP	Languedoc-Roussillon	dt	bor	1		0
Terrasses du Larzac	languedoc	france	AOP	AOP	Languedoc-Roussillon	t	br	1		0
Terres du Midi	languedoc	france	IGP	IGP	Languedoc-Roussillon	t	bor	1		0
Vallée du Paradis	languedoc	france	IGP	IGP	Languedoc-Roussillon	t	bor	1		0
Vallée du Torgan	languedoc	france	IGP	IGP	Languedoc-Roussillon	t	bor	1		0
Vicomté d'Aumelas	languedoc	france	IGP	IGP	Languedoc-Roussillon	t	bor	1		0
Anjou	loire	france	AOP	AOP	Val de Loire	det	bor	1		0
Anjou Brissac	loire	france	AOP	AOP	Val de Loire	t	r	1		0
Anjou Villages	loire	france	AOP	AOP	Val de Loire	t	r	1		0
Anjou-Coteaux de la Loire	loire	france	AOP	AOP	Val de Loire	d	b	1		0
Bonnezeaux	loire	france	AOP	AOP	Val de Loire	d	b	1		0
Bourgueil	loire	france	AOP	AOP	Val de Loire	t	or	1		0
Cabernet d'Anjou	loire	france	AOP	AOP	Val de Loire	t	o	1		0
Cabernet de Saumur	loire	france	AOP	AOP	Val de Loire	t	o	1	absente_inao	2
Calvados	loire	france	IGP	IGP	Val de Loire	t	bor	1		0
Cheverny	loire	france	AOP	AOP	Val de Loire	t	bor	1		0
Chinon	loire	france	AOP	AOP	Val de Loire	t	bor	1		0
Châteaumeillant	loire	france	AOP	AOP	Val de Loire	t	or	1		0
Coteaux d'Ancenis	loire	france	AOP	AOP	Val de Loire	dt	bor	1		0
Coteaux de l'Aubance	loire	france	AOP	AOP	Val de Loire	d	b	1		0
Coteaux de Saumur	loire	france	AOP	AOP	Val de Loire	d	b	1		0
Coteaux de Tannay	loire	france	IGP	IGP	Val de Loire	et	bor	1		0
Coteaux du Cher et de l'Arnon	loire	france	IGP	IGP	Val de Loire	t	bor	1		0
Coteaux du Giennois	loire	france	AOP	AOP	Val de Loire	t	bor	1		0
Coteaux du Layon	loire	france	AOP	AOP	Val de Loire	d	b	1		0
Coteaux du Loir	loire	france	AOP	AOP	Val de Loire	t	bor	1		0
Coteaux du Vendômois	loire	france	AOP	AOP	Val de Loire	dt	bor	1		0
Coulée de Serrant	loire	france	AOP	AOP	Val de Loire	dt	b	1		0
Cour-Cheverny	loire	france	AOP	AOP	Val de Loire	dt	b	1		0
Crémant de Loire	loire	france	AOP	AOP	Val de Loire	e	bo	1		0
Côte Roannaise	loire	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	or	1		0
Côtes d'Auvergne	loire	france	AOP	AOP	Val de Loire	t	bor	1		0
Côtes de la Charité	loire	france	IGP	IGP	Val de Loire	t	bor	1		0
Côtes du Forez	loire	france	AOP	AOP	Bourgogne (Bourgogne, Beaujolais, Jura, Savoie)	t	or	1		0
Fiefs Vendéens	loire	france	AOP	AOP	Val de Loire	t	bor	1		0
Gros Plant du Pays nantais	loire	france	AOP	AOP	Val de Loire	t	b	1		0
Haut-Poitou	loire	france	AOP	AOP	Val de Loire	t	bor	1		0
Jasnières	loire	france	AOP	AOP	Val de Loire	dt	b	1		0
Menetou-Salon	loire	france	AOP	AOP	Val de Loire	t	bor	1		0
Montlouis-sur-Loire	loire	france	AOP	AOP	Val de Loire	dept	b	1		0
Muscadet	loire	france	AOP	AOP	Val de Loire	t	b	1		0
Muscadet Coteaux de la Loire	loire	france	AOP	AOP	Val de Loire	t	b	1		0
Muscadet Côtes de Grandlieu	loire	france	AOP	AOP	Val de Loire	t	b	1		0
Muscadet Sèvre et Maine	loire	france	AOP	AOP	Val de Loire	t	b	1		0
Orléans	loire	france	AOP	AOP	Val de Loire	t	bor	1		0
Orléans-Cléry	loire	france	AOP	AOP	Val de Loire	t	r	1		0
Pouilly-Fumé / Blanc Fumé de Pouilly	loire	france	AOP	AOP	Val de Loire	t	b	1		0
Pouilly-sur-Loire	loire	france	AOP	AOP	Val de Loire	t	b	1		0
Puy-de-Dôme	loire	france	IGP	IGP	Val de Loire	t	bor	1		0
Quarts de Chaume	loire	france	AOP	AOP	Val de Loire	d	b	1		0
Quincy	loire	france	AOP	AOP	Val de Loire	t	b	1		0
Reuilly	loire	france	AOP	AOP	Val de Loire	t	bor	1		0
Rosé d'Anjou	loire	france	AOP	AOP	Val de Loire	t	o	1		0
Rosé de Loire	loire	france	AOP	AOP	Val de Loire	t	o	1		0
Saint-Nicolas-de-Bourgueil	loire	france	AOP	AOP	Val de Loire	t	or	1		0
Saint-Pourçain	loire	france	AOP	AOP	Val de Loire	t	bor	1		0
Sancerre	loire	france	AOP	AOP	Val de Loire	t	bor	1		0
Saumur	loire	france	AOP	AOP	Val de Loire	et	bor	1		0
Saumur-Champigny	loire	france	AOP	AOP	Val de Loire	t	r	1		0
Savennières	loire	france	AOP	AOP	Val de Loire	dt	b	1		0
Savennières Roche aux Moines	loire	france	AOP	AOP	Val de Loire	dt	b	1		0
Touraine	loire	france	AOP	AOP	Val de Loire	det	bor	1		0
Touraine Noble Joué	loire	france	AOP	AOP	Val de Loire	t	o	1		0
Urfé	loire	france	IGP	IGP	Val de Loire	det	bor	1		0
Val de Loire	loire	france	IGP	IGP	Val de Loire	t	bor	1		0
Valençay	loire	france	AOP	AOP	Val de Loire	t	bor	1		0
Vouvray	loire	france	AOP	AOP	Val de Loire	dept	b	1		0
Alenquer	portugal	portugal	DOC/DOP	AOP	Lisboa	t	br	1		676
Alentejano	portugal	portugal	IG/Vinho Regional	IGP	Alentejo	etv	bor	1		706
Alentejo	portugal	portugal	DOC/DOP	AOP	Alentejo	etv	bor	1		677
Algarve	portugal	portugal	IG/Vinho Regional	IGP	Algarve	tv	bor	1		707
Arruda	portugal	portugal	DOC/DOP	AOP	Lisboa	t	br	1		678
Açores	portugal	portugal	IG/Vinho Regional	IGP	Açores	etv	bor	1		708
Bairrada	portugal	portugal	DOC/DOP	AOP	Bairrada	etv	bor	1		679
Beira Atlântico	portugal	portugal	IG/Vinho Regional	IGP	Bairrada	ept	bor	1		709
Beira Interior	portugal	portugal	DOC/DOP	AOP	Beira Interior	etv	bor	1		680
Biscoitos	portugal	portugal	DOC/DOP	AOP	Açores	detv	b	1		681
Bucelas	portugal	portugal	DOC/DOP	AOP	Lisboa	et	br	1		682
Carcavelos	portugal	portugal	DOC/DOP	AOP	Lisboa	v	br	1		683
Colares	portugal	portugal	DOC/DOP	AOP	Lisboa	t	br	1		684
DoTejo	portugal	portugal	DOC/DOP	AOP	Tejo	etv	bor	1		685
Douro	portugal	portugal	DOC/DOP	AOP	Douro	etv	bor	1		686
Duriense	portugal	portugal	IG/Vinho Regional	IGP	Douro	et	bor	1		710
Dão	portugal	portugal	DOC/DOP	AOP	Dão	et	bor	1		687
Encostas d'Aire	portugal	portugal	DOC/DOP	AOP	Lisboa	t	bor	1		688
Graciosa	portugal	portugal	DOC/DOP	AOP	Açores	tv	b	1		689
Lafões	portugal	portugal	DOC/DOP	AOP	Dão	t	br	1		690
Lagoa	portugal	portugal	DOC/DOP	AOP	Algarve	t	br	1		691
Lagos	portugal	portugal	DOC/DOP	AOP	Algarve	t	br	1		692
Lisboa	portugal	portugal	IG/Vinho Regional	IGP	Lisboa	eptv	bor	1		711
Madeira / Vinho da Madeira / Madère / Vin de Madère / Madera / Madeira Wein / Madeira Wine / Vino di Madera / Madeira Wijn	portugal	portugal	DOC/DOP	AOP	Madeira	v		0		693
Madeirense	portugal	portugal	DOC/DOP	AOP	Madeira	t	bor	1		694
Minho	portugal	portugal	IG/Vinho Regional	IGP	Minho	eptv	bor	1		712
Palmela	portugal	portugal	DOC/DOP	AOP	Península de Setúbal	eptv	bor	1		695
Península de Setúbal	portugal	portugal	IG/Vinho Regional	IGP	Península de Setúbal	eptv	bor	1		713
Pico	portugal	portugal	DOC/DOP	AOP	Açores	detv	b	1		696
Portimão	portugal	portugal	DOC/DOP	AOP	Algarve	t	br	1		697
Porto / Port / vinho do Porto / Port Wine / vin de Porto / Oporto / Portvin / Portwein / Portwijn	portugal	portugal	DOC/DOP	AOP	Douro	v	bor	1		698
Setúbal	portugal	portugal	DOC/DOP	AOP	Península de Setúbal	v	br	1		699
Tavira	portugal	portugal	DOC/DOP	AOP	Algarve	t	br	1		700
Tejo	portugal	portugal	IG/Vinho Regional	IGP	Tejo	ept	bor	1		714
Terras da Beira	portugal	portugal	IG/Vinho Regional	IGP	Beira Interior	ept	bor	1		715
Terras de Cister	portugal	portugal	IG/Vinho Regional	IGP	Távora-Varosa	t	bor	1		716
Terras do Dão	portugal	portugal	IG/Vinho Regional	IGP	Dão	et	bor	1		717
Terras Madeirenses	portugal	portugal	IG/Vinho Regional	IGP	Madeira	t	bor	1		718
Torres Vedras	portugal	portugal	DOC/DOP	AOP	Lisboa	t	br	1		701
Transmontano	portugal	portugal	IG/Vinho Regional	IGP	Trás-os-Montes	t	br	1		719
Trás-os-Montes	portugal	portugal	DOC/DOP	AOP	Trás-os-Montes	etv	bor	1		702
Távora-Varosa	portugal	portugal	DOC/DOP	AOP	Távora-Varosa	et	bor	1		703
Vinho Verde	portugal	portugal	DOC/DOP	AOP	Minho	et	bor	1		704
Óbidos	portugal	portugal	DOC/DOP	AOP	Lisboa	et	bor	1		705
Alpes-de-Haute-Provence	provence	france	IGP	IGP	Provence-Corse	t	bor	1		0
Alpes-Maritimes	provence	france	IGP	IGP	Provence-Corse	t	bor	1		0
Alpilles	provence	france	IGP	IGP	Provence-Corse	t	bor	1		0
Bandol	provence	france	AOP	AOP	Provence-Corse	t	bor	1		0
Bellet / Vin de Bellet	provence	france	AOP	AOP	Provence-Corse	t	bor	1		0
Cassis	provence	france	AOP	AOP	Provence-Corse	t	bor	1		0
Coteaux d'Aix-en-Provence	provence	france	AOP	AOP	Provence-Corse	t	bor	1		0
Coteaux Varois en Provence	provence	france	AOP	AOP	Provence-Corse	t	bor	1		0
Côtes de Provence	provence	france	AOP	AOP	Provence-Corse	t	bor	1		0
Hautes-Alpes	provence	france	IGP	IGP	Provence-Corse	et	bor	1		0
Les Baux de Provence	provence	france	AOP	AOP	Provence-Corse	t	bor	1		0
Maures	provence	france	IGP	IGP	Provence-Corse	et	bor	1		0
Mont Caume	provence	france	IGP	IGP	Provence-Corse	et	bor	1		0
Méditerranée	provence	france	IGP	IGP	Provence-Corse	et	bor	1		0
Palette	provence	france	AOP	AOP	Provence-Corse	t	bor	1		0
Pays des Bouches-du-Rhône	provence	france	IGP	IGP	Provence-Corse	t	bor	1		0
Var	provence	france	IGP	IGP	Provence-Corse	et	bor	1		0
Ardèche	rhone	france	IGP	IGP	Vallée du Rhône	t	bor	1		0
Beaumes de Venise	rhone	france	AOP	AOP	Vallée du Rhône	t	r	1		0
Cairanne	rhone	france	AOP	AOP	Vallée du Rhône	t	br	1		0
Château-Grillet	rhone	france	AOP	AOP	Vallée du Rhône	t	b	1		0
Châteauneuf-du-Pape	rhone	france	AOP	AOP	Vallée du Rhône	t	br	1		0
Châtillon-en-Diois	rhone	france	AOP	AOP	Vallée du Rhône	t	bor	1		0
Clairette de Die	rhone	france	AOP	AOP	Vallée du Rhône	ae	b	1		0
Collines Rhodaniennes	rhone	france	IGP	IGP	Vallée du Rhône	et	bor	1		0
Comtés Rhodaniens	rhone	france	IGP	IGP	Vallée du Rhône	t	bor	1		0
Condrieu	rhone	france	AOP	AOP	Vallée du Rhône	dt	b	1		0
Cornas	rhone	france	AOP	AOP	Vallée du Rhône	t	r	1		0
Costières de Nîmes	rhone	france	AOP	AOP	Vallée du Rhône	t	bor	1		0
Coteaux de Die	rhone	france	AOP	AOP	Vallée du Rhône	t	b	1		0
Coteaux des Baronnies	rhone	france	IGP	IGP	Vallée du Rhône	et	bor	1		0
Crozes-Hermitage / Crozes-Ermitage	rhone	france	AOP	AOP	Vallée du Rhône	t	br	1		0
Crémant de Die	rhone	france	AOP	AOP	Vallée du Rhône	e	b	1		0
Côte Rôtie	rhone	france	AOP	AOP	Vallée du Rhône	t	r	1		0
Côtes du Rhône	rhone	france	AOP	AOP	Vallée du Rhône	t	bor	1		0
Côtes du Rhône Villages	rhone	france	AOP	AOP	Vallée du Rhône	t	bor	1		0
Côtes du Vivarais	rhone	france	AOP	AOP	Vallée du Rhône	t	bor	1		0
Drôme	rhone	france	IGP	IGP	Vallée du Rhône	t	bor	1		0
Duché d'Uzès	rhone	france	AOP	AOP	Vallée du Rhône	t	bor	1		0
Gigondas	rhone	france	AOP	AOP	Vallée du Rhône	t	bor	1		0
Grignan-les-Adhémar	rhone	france	AOP	AOP	Vallée du Rhône	t	bor	1		0
Hermitage / Ermitage / L'Hermitage / L'Ermitage	rhone	france	AOP	AOP	Vallée du Rhône	dt	br	1		0
Laudun	rhone	france	AOP	AOP	Vallée du Rhône	t	br	1	demande	0
Lirac	rhone	france	AOP	AOP	Vallée du Rhône	t	bor	1		0
Luberon	rhone	france	AOP	AOP	Vallée du Rhône	t	bor	1		0
Muscat de Beaumes-de-Venise	rhone	france	AOP	AOP	Vins doux naturels	v	bor	1		0
Pierrevert	rhone	france	AOP	AOP	Vallée du Rhône	t	bor	1		0
Rasteau	rhone	france	AOP	AOP	Vallée du Rhône	tv	bor	1		0
Saint-Joseph	rhone	france	AOP	AOP	Vallée du Rhône	t	br	1		0
Saint-Péray	rhone	france	AOP	AOP	Vallée du Rhône	et	b	1		0
Tavel	rhone	france	AOP	AOP	Vallée du Rhône	t	o	1		0
Vacqueyras	rhone	france	AOP	AOP	Vallée du Rhône	t	bor	1		0
Vaucluse	rhone	france	IGP	IGP	Vallée du Rhône	t	bor	1		0
Ventoux	rhone	france	AOP	AOP	Vallée du Rhône	t	bor	1		0
Vinsobres	rhone	france	AOP	AOP	Vallée du Rhône	t	br	1		0
Agenais	sud_ouest	france	IGP	IGP	Sud-Ouest	det	bor	0		0
Ariège	sud_ouest	france	IGP	IGP	Sud-Ouest	dt	bor	1		0
Aveyron	sud_ouest	france	IGP	IGP	Sud-Ouest	t	bor	1		0
Bergerac	sud_ouest	france	AOP	AOP	Sud-Ouest (Aquitaine)	t	bor	1		0
Bordeaux	sud_ouest	france	AOP	AOP	Sud-Ouest (Aquitaine)	dt	bor	1		0
Bordeaux supérieur	sud_ouest	france	AOP	AOP	Sud-Ouest (Aquitaine)	dt	br	1		0
Brulhois	sud_ouest	france	AOP	AOP	Toulouse-Pyrénées	t	or	1		0
Buzet	sud_ouest	france	AOP	AOP	Sud-Ouest (Aquitaine)	t	bor	1		0
Béarn	sud_ouest	france	AOP	AOP	Toulouse-Pyrénées	t	bor	1		0
Cahors	sud_ouest	france	AOP	AOP	Toulouse-Pyrénées	t	r	1		0
Comté Tolosan	sud_ouest	france	IGP	IGP	Sud-Ouest	det	bor	1		0
Corrèze	sud_ouest	france	AOP	AOP	Sud-Ouest	dt	br	1		0
Coteaux de Glanes	sud_ouest	france	IGP	IGP	Sud-Ouest	t	bor	1		0
Coteaux du Quercy	sud_ouest	france	AOP	AOP	Toulouse-Pyrénées	t	or	1		0
Côtes de Bergerac	sud_ouest	france	AOP	AOP	Sud-Ouest (Aquitaine)	dt	br	1		0
Côtes de Duras	sud_ouest	france	AOP	AOP	Sud-Ouest (Aquitaine)	dt	bor	1		0
Côtes de Gascogne	sud_ouest	france	IGP	IGP	Sud-Ouest	dt	bor	1		0
Côtes de Millau	sud_ouest	france	AOP	AOP	Toulouse-Pyrénées	t	bor	1		0
Côtes de Montravel	sud_ouest	france	AOP	AOP	Sud-Ouest (Aquitaine)	d	b	1		0
Côtes du Lot	sud_ouest	france	IGP	IGP	Sud-Ouest	t	bor	1		0
Côtes du Marmandais	sud_ouest	france	AOP	AOP	Sud-Ouest (Aquitaine)	t	bor	1		0
Côtes du Tarn	sud_ouest	france	IGP	IGP	Sud-Ouest	dt	bor	1		0
Entraygues - Le Fel	sud_ouest	france	AOP	AOP	Toulouse-Pyrénées	t	bor	1		0
Estaing	sud_ouest	france	AOP	AOP	Toulouse-Pyrénées	t	bor	1		0
Floc de Gascogne	sud_ouest	france	AOP	AOP	Armagnac	v	bo	1		0
Fronton	sud_ouest	france	AOP	AOP	Toulouse-Pyrénées	t	or	1		0
Gaillac	sud_ouest	france	AOP	AOP	Toulouse-Pyrénées	adet	bor	1		0
Gaillac premières côtes	sud_ouest	france	AOP	AOP	Toulouse-Pyrénées	t	b	1		0
Gers	sud_ouest	france	IGP	IGP	Sud-Ouest	det	bor	1		0
Haut-Montravel	sud_ouest	france	AOP	AOP	Sud-Ouest (Aquitaine)	d	b	1		0
Haute-Vienne	sud_ouest	france	IGP	IGP	Sud-Ouest	t	bor	1		0
Irouléguy	sud_ouest	france	AOP	AOP	Toulouse-Pyrénées	t	bor	1		0
Jurançon	sud_ouest	france	AOP	AOP	Toulouse-Pyrénées	dt	b	1		0
Landes	sud_ouest	france	IGP	IGP	Sud-Ouest	det	bor	1		0
Lavilledieu	sud_ouest	france	IGP	IGP	Toulouse-Pyrénées	t	or	1		0
Madiran	sud_ouest	france	AOP	AOP	Toulouse-Pyrénées	t	r	1		0
Marcillac	sud_ouest	france	AOP	AOP	Toulouse-Pyrénées	t	or	1		0
Monbazillac	sud_ouest	france	AOP	AOP	Sud-Ouest (Aquitaine)	d	b	1		0
Montravel	sud_ouest	france	AOP	AOP	Sud-Ouest (Aquitaine)	t	br	1		0
Pacherenc du Vic-Bilh	sud_ouest	france	AOP	AOP	Toulouse-Pyrénées	dt	b	1		0
Pays de Brive	sud_ouest	france	IGP	IGP	Sud-Ouest	dt	bor	1		0
Pécharmant	sud_ouest	france	AOP	AOP	Sud-Ouest (Aquitaine)	t	r	1		0
Périgord	sud_ouest	france	IGP	IGP	Sud-Ouest	dt	bor	1		0
Rosette	sud_ouest	france	AOP	AOP	Sud-Ouest (Aquitaine)	d	b	1		0
Saint-Mont	sud_ouest	france	AOP	AOP	Toulouse-Pyrénées	t	bor	1		0
Saint-Sardos	sud_ouest	france	AOP	AOP	Toulouse-Pyrénées	t	or	1		0
Saussignac	sud_ouest	france	AOP	AOP	Sud-Ouest (Aquitaine)	d	b	1		0
Thézac-Perricard	sud_ouest	france	IGP	IGP	Sud-Ouest	dt	bor	1		0
Tursan	sud_ouest	france	AOP	AOP	Toulouse-Pyrénées	t	bor	1		0
Aargau	suisse	suisse	AOC cantonale	IG	Argovie	*		0		796
Appenzell Ausserrhoden	suisse	suisse	AOC cantonale	IG	Appenzell Rhodes-Extérieures	*		0		796
Appenzell Innerrhoden	suisse	suisse	AOC cantonale	IG	Appenzell Rhodes-Intérieures	*		0		796
Basel-Landschaft	suisse	suisse	AOC cantonale	IG	Bâle-Campagne	*		0		796
Basel-Stadt	suisse	suisse	AOC cantonale	IG	Bâle-Ville	*		0		796
Bern / Berne	suisse	suisse	AOC cantonale	IG	Berne	*		0		796
Bianco del Ticino	suisse	suisse	AOC cantonale	IG	Tessin	*	b	0		796
Bielersee / Lac de Bienne	suisse	suisse	AOC régionale	IG	Berne	*		0		796
Bonvillars	suisse	suisse	AOC régionale	IG	Vaud	*		0		796
Calamin	suisse	suisse	AOC régionale	IG	Vaud	*		0		796
Chablais	suisse	suisse	AOC régionale	IG	Vaud	*		0		796
Cheyres	suisse	suisse	AOC régionale	IG	Fribourg	*		0		796
Château de Choully	suisse	suisse	AOC locale	IG	Genève	*		0		796
Château de Collex	suisse	suisse	AOC locale	IG	Genève	*		0		796
Château du Crest	suisse	suisse	AOC locale	IG	Genève	*		0		796
Coteau de Bossy	suisse	suisse	AOC locale	IG	Genève	*		0		796
Coteau de Bourdigny	suisse	suisse	AOC locale	IG	Genève	*		0		796
Coteau de Chevrens	suisse	suisse	AOC locale	IG	Genève	*		0		796
Coteau de Choulex	suisse	suisse	AOC locale	IG	Genève	*		0		796
Coteau de Choully	suisse	suisse	AOC locale	IG	Genève	*		0		796
Coteau de Genthod	suisse	suisse	AOC locale	IG	Genève	*		0		796
Coteau de la vigne blanche	suisse	suisse	AOC locale	IG	Genève	*		0		796
Coteau de Lully	suisse	suisse	AOC locale	IG	Genève	*		0		796
Coteau de Peissy	suisse	suisse	AOC locale	IG	Genève	*		0		796
Coteau des Baillets	suisse	suisse	AOC locale	IG	Genève	*		0		796
Coteaux de Dardagny	suisse	suisse	AOC locale	IG	Genève	*		0		796
Coteaux de Peney	suisse	suisse	AOC locale	IG	Genève	*		0		796
Côtes de Landecy	suisse	suisse	AOC locale	IG	Genève	*		0		796
Côtes de Russin	suisse	suisse	AOC locale	IG	Genève	*		0		796
Côtes-de-l'Orbe	suisse	suisse	AOC régionale	IG	Vaud	*		0		796
Domaine de l'Abbaye	suisse	suisse	AOC locale	IG	Genève	*		0		796
Dézaley	suisse	suisse	AOC régionale	IG	Vaud	*		0		796
Dézaley-Marsens	suisse	suisse	AOC régionale	IG	Vaud	*		0		796
Genève	suisse	suisse	AOC cantonale	IG	Genève	*		0		796
Glarus	suisse	suisse	AOC cantonale	IG	Glaris	*		0		796
Grand Carraz	suisse	suisse	AOC locale	IG	Genève	*		0		796
Graubünden / Grigioni	suisse	suisse	AOC cantonale	IG	Grisons	*		0		796
Jura	suisse	suisse	AOC cantonale	IG	Jura	*		0		796
La Côte	suisse	suisse	AOC régionale	IG	Vaud	*		0		796
La Feuillée	suisse	suisse	AOC locale	IG	Genève	*		0		796
Lavaux	suisse	suisse	AOC régionale	IG	Vaud	*		0		796
Luzern	suisse	suisse	AOC cantonale	IG	Lucerne	*		0		796
Mandement de Jussy	suisse	suisse	AOC locale	IG	Genève	*		0		796
Neuchâtel	suisse	suisse	AOC cantonale	IG	Neuchâtel	*		0		796
Nidwalden	suisse	suisse	AOC cantonale	IG	Nidwald	*		0		796
Obwalden	suisse	suisse	AOC cantonale	IG	Obwald	*		0		796
Rosato del Ticino	suisse	suisse	AOC cantonale	IG	Tessin	*	o	0		796
Rosso del Ticino	suisse	suisse	AOC cantonale	IG	Tessin	*	r	0		796
Rougemont	suisse	suisse	AOC locale	IG	Genève	*		0		796
Schaffhausen	suisse	suisse	AOC cantonale	IG	Schaffhouse	*		0		796
Schwyz	suisse	suisse	AOC cantonale	IG	Schwytz	*		0		796
Solothurn	suisse	suisse	AOC cantonale	IG	Soleure	*		0		796
St. Gallen	suisse	suisse	AOC cantonale	IG	Saint-Gall	*		0		796
Thunersee	suisse	suisse	AOC régionale	IG	Berne	*		0		796
Thurgau	suisse	suisse	AOC cantonale	IG	Thurgovie	*		0		796
Ticino	suisse	suisse	AOC cantonale	IG	Tessin	*		0		796
Uri	suisse	suisse	AOC cantonale	IG	Uri	*		0		796
Valais / Wallis	suisse	suisse	AOC cantonale	IG	Valais	*		0		796
Vaud	suisse	suisse	AOC cantonale	IG	Vaud	*		0		796
Vully	suisse	suisse	AOC régionale	IG	Fribourg / Vaud	*		0		796
Zug	suisse	suisse	AOC cantonale	IG	Zoug	*		0		796
Zürich	suisse	suisse	AOC cantonale	IG	Zurich	*		0		796
Zürichsee	suisse	suisse	AOC régionale	IG	Schwytz / Zurich	*		0		796`,APP_COMPL_SOURCES=["https://info.agriculture.gouv.fr/gedei/site/bo-agri/document_administratif-1713c806-226b-49c7-b55f-d02eee72b717/telechargement","https://info.agriculture.gouv.fr/boagri/document_administratif-587d5ea5-ef21-44d1-ad87-80a5851ec807/telechargement","https://ec.europa.eu/geographical-indications-register/eambrosia-public-api/api/v1/attachments/6203","https://info.agriculture.gouv.fr/boagri/document_administratif-6dd3dd0c-592f-43d0-a6a2-baf46dd570b8/telechargement","https://info.agriculture.gouv.fr/boagri/document_administratif-8acb7143-49ca-4e68-a032-d947fa576460/telechargement","https://info.agriculture.gouv.fr/boagri/document_administratif-4d6e5152-08b2-47c6-adf7-4578a78bfe78/telechargement","https://info.agriculture.gouv.fr/boagri/document_administratif-87705d16-5cc6-4a06-b9a6-0d72813a3371/telechargement","https://info.agriculture.gouv.fr/boagri/document_administratif-55d03fa0-d4a5-4687-81e0-55c6353e73e2/telechargement","https://info.agriculture.gouv.fr/boagri/document_administratif-59d3a419-514e-4364-9c6c-526c38d753f5/telechargement","https://info.agriculture.gouv.fr/boagri/document_administratif-d2e88ee4-e7eb-4c2c-b1d9-d7c981ffb8f7/telechargement","https://info.agriculture.gouv.fr/gedei/site/bo-agri/document_administratif-ea945faf-27fe-47a6-a65e-83dd7ff7fd05/telechargement","https://info.agriculture.gouv.fr/boagri/document_administratif-e6cb8ffc-217c-492d-be27-6748e8f050db/telechargement","https://info.agriculture.gouv.fr/boagri/document_administratif-0987fc2a-14be-4f0a-9bc7-b08cc3abf745/telechargement","https://info.agriculture.gouv.fr/boagri/document_administratif-ec0fa131-4766-401d-9f09-aa0f942d6504/telechargement","https://info.agriculture.gouv.fr/boagri/document_administratif-2128d40f-f2c2-436a-8d1c-cd993626aa30/telechargement","https://info.agriculture.gouv.fr/boagri/document_administratif-93c9cf03-448c-4a5e-88aa-60456dd707e6/telechargement","https://info.agriculture.gouv.fr/gedei/site/bo-agri/document_administratif-e04c94be-3623-4c86-890a-ab1dbfd4ab59/telechargement","https://info.agriculture.gouv.fr/gedei/site/bo-agri/document_administratif-606d5181-139d-4c39-b7c0-ae4daaf8de55/telechargement","https://info.agriculture.gouv.fr/gedei/site/bo-agri/document_administratif-78f0132e-3153-4ff4-a2b1-3ccb70539d00/telechargement","https://info.agriculture.gouv.fr/gedei/site/bo-agri/document_administratif-71b54b4c-4520-4c67-be83-bc7f50bb737b/telechargement","https://info.agriculture.gouv.fr/boagri/document_administratif-62da88eb-a5b8-471d-9cdc-e7a3f5367a6e/telechargement"],APP_COMPL_TXT=`Beaujolais Beaujeu	beaujolais	AOP	AOP	t	bor	dgc	Beaujolais	Beaujeu	1	1	arrêté du 5 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Beaujolais Blacé	beaujolais	AOP	AOP	t	bor	dgc	Beaujolais	Blacé	1	1	arrêté du 5 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Beaujolais Cercié	beaujolais	AOP	AOP	t	bor	dgc	Beaujolais	Cercié	1	1	arrêté du 5 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Beaujolais Charentay	beaujolais	AOP	AOP	t	bor	dgc	Beaujolais	Charentay	1	1	arrêté du 5 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Beaujolais Chânes	beaujolais	AOP	AOP	t	bor	dgc	Beaujolais	Chânes	1	1	arrêté du 5 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Beaujolais Denicé	beaujolais	AOP	AOP	t	bor	dgc	Beaujolais	Denicé	1	1	arrêté du 5 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Beaujolais Emeringes	beaujolais	AOP	AOP	t	bor	dgc	Beaujolais	Emeringes	1	1	arrêté du 5 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Beaujolais Jullié	beaujolais	AOP	AOP	t	bor	dgc	Beaujolais	Jullié	1	1	arrêté du 5 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Beaujolais La Chapelle-de-Guinchay	beaujolais	AOP	AOP	t	bor	dgc	Beaujolais	La Chapelle-de-Guinchay	1	1	arrêté du 5 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Beaujolais Lancié	beaujolais	AOP	AOP	t	bor	dgc	Beaujolais	Lancié	1	1	arrêté du 5 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Beaujolais Lantignié	beaujolais	AOP	AOP	t	bor	dgc	Beaujolais	Lantignié	1	1	arrêté du 5 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Beaujolais Le Perréon	beaujolais	AOP	AOP	t	bor	dgc	Beaujolais	Le Perréon	1	1	arrêté du 5 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Beaujolais Les Ardillats	beaujolais	AOP	AOP	t	bor	dgc	Beaujolais	Les Ardillats	1	1	arrêté du 5 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Beaujolais Leynes	beaujolais	AOP	AOP	t	bor	dgc	Beaujolais	Leynes	1	1	arrêté du 5 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Beaujolais Marchampt	beaujolais	AOP	AOP	t	bor	dgc	Beaujolais	Marchampt	1	1	arrêté du 5 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Beaujolais Montmelas-Saint-Sorlin	beaujolais	AOP	AOP	t	bor	dgc	Beaujolais	Montmelas-Saint-Sorlin	1	1	arrêté du 5 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Beaujolais Odenas	beaujolais	AOP	AOP	t	bor	dgc	Beaujolais	Odenas	1	1	arrêté du 5 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Beaujolais Pruzilly	beaujolais	AOP	AOP	t	bor	dgc	Beaujolais	Pruzilly	1	1	arrêté du 5 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Beaujolais Quincié-en-Beaujolais	beaujolais	AOP	AOP	t	bor	dgc	Beaujolais	Quincié-en-Beaujolais	1	1	arrêté du 5 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Beaujolais Rivolet	beaujolais	AOP	AOP	t	bor	dgc	Beaujolais	Rivolet	1	1	arrêté du 5 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Beaujolais Romanèche-Thorins	beaujolais	AOP	AOP	t	bor	dgc	Beaujolais	Romanèche-Thorins	1	1	arrêté du 5 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Beaujolais Saint-Didier-sur-Beaujeu	beaujolais	AOP	AOP	t	bor	dgc	Beaujolais	Saint-Didier-sur-Beaujeu	1	1	arrêté du 5 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Beaujolais Saint-Etienne-des-Oullières	beaujolais	AOP	AOP	t	bor	dgc	Beaujolais	Saint-Etienne-des-Oullières	1	1	arrêté du 5 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Beaujolais Saint-Etienne-la-Varenne	beaujolais	AOP	AOP	t	bor	dgc	Beaujolais	Saint-Etienne-la-Varenne	1	1	arrêté du 5 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Beaujolais Saint-Julien	beaujolais	AOP	AOP	t	bor	dgc	Beaujolais	Saint-Julien	1	1	arrêté du 5 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Beaujolais Saint-Lager	beaujolais	AOP	AOP	t	bor	dgc	Beaujolais	Saint-Lager	1	1	arrêté du 5 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Beaujolais Saint-Symphorien-d’Ancelles	beaujolais	AOP	AOP	t	bor	dgc	Beaujolais	Saint-Symphorien-d’Ancelles	1	1	arrêté du 5 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Beaujolais Salles-Arbuissonnas-en-Beaujolais	beaujolais	AOP	AOP	t	bor	dgc	Beaujolais	Salles-Arbuissonnas-en-Beaujolais	1	1	arrêté du 5 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Beaujolais Vaux-en-Beaujolais	beaujolais	AOP	AOP	t	bor	dgc	Beaujolais	Vaux-en-Beaujolais	1	1	arrêté du 5 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Beaujolais Vauxrenard	beaujolais	AOP	AOP	t	bor	dgc	Beaujolais	Vauxrenard	1	1	arrêté du 5 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Beaujolais Villages	beaujolais	AOP	AOP	t	bor	dgc	Beaujolais	Beaujolais-Villages;Villages	1	1	arrêté du 5 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Côtes de Bordeaux Blaye	bordeaux	AOP	AOP	t	br	dgc	Côtes de Bordeaux	Blaye Côtes de Bordeaux;Blaye	1	15	arrêté du 4 juin 2026 (JORF 07/06/2026, BO n°24 du 11/06/2026)
Côtes de Bordeaux Cadillac	bordeaux	AOP	AOP	t	r	dgc	Côtes de Bordeaux	Cadillac Côtes de Bordeaux;Cadillac	1	15	arrêté du 4 juin 2026 (JORF 07/06/2026, BO n°24 du 11/06/2026)
Côtes de Bordeaux Castillon	bordeaux	AOP	AOP	t	r	dgc	Côtes de Bordeaux	Castillon Côtes de Bordeaux;Castillon	1	15	arrêté du 4 juin 2026 (JORF 07/06/2026, BO n°24 du 11/06/2026)
Côtes de Bordeaux Francs	bordeaux	AOP	AOP	td	br	dgc	Côtes de Bordeaux	Francs Côtes de Bordeaux;Francs	1	15	arrêté du 4 juin 2026 (JORF 07/06/2026, BO n°24 du 11/06/2026)
Côtes de Bordeaux Sainte-Foy	bordeaux	AOP	AOP	td	br	dgc	Côtes de Bordeaux	Sainte-Foy Côtes de Bordeaux;Sainte-Foy	1	15	arrêté du 4 juin 2026 (JORF 07/06/2026, BO n°24 du 11/06/2026)
Bourgogne Chitry	bourgogne	AOP	AOP	t	bor	dgc	Bourgogne	Chitry	1	11	arrêté du 6 janvier 2026 (JORF 10/01/2026, BO n°03 du 15/01/2026)
Bourgogne Coulanges-la-Vineuse	bourgogne	AOP	AOP	t	bor	dgc	Bourgogne	Coulanges-la-Vineuse	1	11	arrêté du 6 janvier 2026 (JORF 10/01/2026, BO n°03 du 15/01/2026)
Bourgogne Côte Chalonnaise	bourgogne	AOP	AOP	t	bor	dgc	Bourgogne	Côte Chalonnaise	1	11	arrêté du 6 janvier 2026 (JORF 10/01/2026, BO n°03 du 15/01/2026)
Bourgogne Côte d’Or	bourgogne	AOP	AOP	t	br	dgc	Bourgogne	Côte d’Or	1	11	arrêté du 6 janvier 2026 (JORF 10/01/2026, BO n°03 du 15/01/2026)
Bourgogne Côte Saint-Jacques	bourgogne	AOP	AOP	t	bor	dgc	Bourgogne	Côte Saint-Jacques	1	11	arrêté du 6 janvier 2026 (JORF 10/01/2026, BO n°03 du 15/01/2026)
Bourgogne Côtes du Couchois	bourgogne	AOP	AOP	t	r	dgc	Bourgogne	Côtes du Couchois	1	11	arrêté du 6 janvier 2026 (JORF 10/01/2026, BO n°03 du 15/01/2026)
Bourgogne Côtes d’Auxerre	bourgogne	AOP	AOP	t	bor	dgc	Bourgogne	Côtes d’Auxerre	1	11	arrêté du 6 janvier 2026 (JORF 10/01/2026, BO n°03 du 15/01/2026)
Bourgogne Epineuil	bourgogne	AOP	AOP	t	or	dgc	Bourgogne	Bourgogne Épineuil;Epineuil	1	11	arrêté du 6 janvier 2026 (JORF 10/01/2026, BO n°03 du 15/01/2026)
Bourgogne Hautes Côtes de Beaune	bourgogne	AOP	AOP	t	bor	dgc	Bourgogne	Hautes Côtes de Beaune	1	11	arrêté du 6 janvier 2026 (JORF 10/01/2026, BO n°03 du 15/01/2026)
Bourgogne Hautes Côtes de Nuits	bourgogne	AOP	AOP	t	bor	dgc	Bourgogne	Hautes Côtes de Nuits	1	11	arrêté du 6 janvier 2026 (JORF 10/01/2026, BO n°03 du 15/01/2026)
Bourgogne La Chapelle Notre-Dame	bourgogne	AOP	AOP	t	bor	dgc	Bourgogne	La Chapelle Notre-Dame	1	11	arrêté du 6 janvier 2026 (JORF 10/01/2026, BO n°03 du 15/01/2026)
Bourgogne Le Chapitre	bourgogne	AOP	AOP	t	bor	dgc	Bourgogne	Le Chapitre	1	11	arrêté du 6 janvier 2026 (JORF 10/01/2026, BO n°03 du 15/01/2026)
Bourgogne Montrecul	bourgogne	AOP	AOP	t	bor	dgc	Bourgogne	Montrecul	1	11	arrêté du 6 janvier 2026 (JORF 10/01/2026, BO n°03 du 15/01/2026)
Bourgogne Tonnerre	bourgogne	AOP	AOP	t	b	dgc	Bourgogne	Tonnerre	1	11	arrêté du 6 janvier 2026 (JORF 10/01/2026, BO n°03 du 15/01/2026)
Mâcon Azé	bourgogne	AOP	AOP	t	bor	dgc	Mâcon	Azé	1	3	arrêté du 7 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Mâcon Bray	bourgogne	AOP	AOP	t	bor	dgc	Mâcon	Bray	1	3	arrêté du 7 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Mâcon Burgy	bourgogne	AOP	AOP	t	bor	dgc	Mâcon	Burgy	1	3	arrêté du 7 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Mâcon Bussières	bourgogne	AOP	AOP	t	bor	dgc	Mâcon	Bussières	1	3	arrêté du 7 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Mâcon Chaintré	bourgogne	AOP	AOP	t	bor	dgc	Mâcon	Chaintré	1	3	arrêté du 7 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Mâcon Chardonnay	bourgogne	AOP	AOP	t	bor	dgc	Mâcon	Chardonnay	1	3	arrêté du 7 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Mâcon Charnay-lès-Mâcon	bourgogne	AOP	AOP	t	bor	dgc	Mâcon	Charnay-lès-Mâcon	1	3	arrêté du 7 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Mâcon Cruzille	bourgogne	AOP	AOP	t	bor	dgc	Mâcon	Cruzille	1	3	arrêté du 7 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Mâcon Davayé	bourgogne	AOP	AOP	t	bor	dgc	Mâcon	Davayé	1	3	arrêté du 7 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Mâcon Fuissé	bourgogne	AOP	AOP	t	b	dgc	Mâcon	Fuissé	1	3	arrêté du 7 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Mâcon Igé	bourgogne	AOP	AOP	t	bor	dgc	Mâcon	Igé	1	3	arrêté du 7 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Mâcon La Roche-Vineuse	bourgogne	AOP	AOP	t	bor	dgc	Mâcon	La Roche-Vineuse	1	3	arrêté du 7 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Mâcon Loché	bourgogne	AOP	AOP	t	b	dgc	Mâcon	Loché	1	3	arrêté du 7 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Mâcon Lugny	bourgogne	AOP	AOP	t	bor	dgc	Mâcon	Lugny	1	3	arrêté du 7 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Mâcon Mancey	bourgogne	AOP	AOP	t	bor	dgc	Mâcon	Mancey	1	3	arrêté du 7 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Mâcon Milly-Lamartine	bourgogne	AOP	AOP	t	bor	dgc	Mâcon	Milly-Lamartine	1	3	arrêté du 7 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Mâcon Montbellet	bourgogne	AOP	AOP	t	b	dgc	Mâcon	Montbellet	1	3	arrêté du 7 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Mâcon Pierreclos	bourgogne	AOP	AOP	t	bor	dgc	Mâcon	Pierreclos	1	3	arrêté du 7 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Mâcon Prissé	bourgogne	AOP	AOP	t	bor	dgc	Mâcon	Prissé	1	3	arrêté du 7 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Mâcon Péronne	bourgogne	AOP	AOP	t	bor	dgc	Mâcon	Péronne	1	3	arrêté du 7 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Mâcon Saint-Gengoux-le-National	bourgogne	AOP	AOP	t	bor	dgc	Mâcon	Saint-Gengoux-le-National	1	3	arrêté du 7 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Mâcon Serrières	bourgogne	AOP	AOP	t	or	dgc	Mâcon	Serrières	1	3	arrêté du 7 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Mâcon Solutré-Pouilly	bourgogne	AOP	AOP	t	b	dgc	Mâcon	Solutré-Pouilly	1	3	arrêté du 7 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Mâcon Uchizy	bourgogne	AOP	AOP	t	b	dgc	Mâcon	Uchizy	1	3	arrêté du 7 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Mâcon Vergisson	bourgogne	AOP	AOP	t	b	dgc	Mâcon	Vergisson	1	3	arrêté du 7 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Mâcon Verzé	bourgogne	AOP	AOP	t	bor	dgc	Mâcon	Verzé	1	3	arrêté du 7 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Mâcon Villages	bourgogne	AOP	AOP	t	b	dgc	Mâcon	Mâcon-Villages;Villages	1	3	arrêté du 7 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Mâcon Vinzelles	bourgogne	AOP	AOP	t	b	dgc	Mâcon	Vinzelles	1	3	arrêté du 7 août 2026 (JORF 13/08/2026, BO n°34 du 20/08/2026)
Vin de Corse Calvi	corse	AOP	AOP	t	bor	dgc	Corse / Vin de Corse	Corse Calvi;Calvi	1	16	arrêté du 6 décembre 2019 (JORF 08/12/2019, BO-AGRI 12/12/2019) — dernier cahier des charges homologué cité par la fiche INAO
Vin de Corse Coteaux du Cap Corse	corse	AOP	AOP	t	bor	dgc	Corse / Vin de Corse	Corse Coteaux du Cap Corse;Coteaux du Cap Corse	1	16	arrêté du 6 décembre 2019 (JORF 08/12/2019, BO-AGRI 12/12/2019) — dernier cahier des charges homologué cité par la fiche INAO
Vin de Corse Figari	corse	AOP	AOP	t	bor	dgc	Corse / Vin de Corse	Corse Figari;Figari	1	16	arrêté du 6 décembre 2019 (JORF 08/12/2019, BO-AGRI 12/12/2019) — dernier cahier des charges homologué cité par la fiche INAO
Vin de Corse Porto-Vecchio	corse	AOP	AOP	t	bor	dgc	Corse / Vin de Corse	Corse Porto-Vecchio;Porto-Vecchio	1	16	arrêté du 6 décembre 2019 (JORF 08/12/2019, BO-AGRI 12/12/2019) — dernier cahier des charges homologué cité par la fiche INAO
Vin de Corse Sartène	corse	AOP	AOP	t	bor	dgc	Corse / Vin de Corse	Corse Sartène;Sartène	1	16	arrêté du 6 décembre 2019 (JORF 08/12/2019, BO-AGRI 12/12/2019) — dernier cahier des charges homologué cité par la fiche INAO
Vin de France	france	VSIG	SIG	*		vsig		VSIG;Vin sans IG	0	-1	
Crémant de Savoie	jura_savoie	AOP	AOP	e	b	dgc	Vin de Savoie / Savoie	Vin de Savoie Crémant;Savoie Crémant	1	0	arrêté du 14 juin 2023 (JORF 22/06/2023, BO-AGRI 06/07/2023)
Vin de Savoie Abymes	jura_savoie	AOP	AOP	t	b	dgc	Vin de Savoie / Savoie	Vin de Savoie Les Abymes;Abymes	1	0	arrêté du 14 juin 2023 (JORF 22/06/2023, BO-AGRI 06/07/2023)
Vin de Savoie Apremont	jura_savoie	AOP	AOP	t	b	dgc	Vin de Savoie / Savoie	Apremont	1	0	arrêté du 14 juin 2023 (JORF 22/06/2023, BO-AGRI 06/07/2023)
Vin de Savoie Arbin	jura_savoie	AOP	AOP	t	r	dgc	Vin de Savoie / Savoie	Arbin	1	0	arrêté du 14 juin 2023 (JORF 22/06/2023, BO-AGRI 06/07/2023)
Vin de Savoie Ayze	jura_savoie	AOP	AOP	te	b	dgc	Vin de Savoie / Savoie	Ayze	1	0	arrêté du 14 juin 2023 (JORF 22/06/2023, BO-AGRI 06/07/2023)
Vin de Savoie Chautagne	jura_savoie	AOP	AOP	t	br	dgc	Vin de Savoie / Savoie	Chautagne	1	0	arrêté du 14 juin 2023 (JORF 22/06/2023, BO-AGRI 06/07/2023)
Vin de Savoie Chignin	jura_savoie	AOP	AOP	t	br	dgc	Vin de Savoie / Savoie	Chignin	1	0	arrêté du 14 juin 2023 (JORF 22/06/2023, BO-AGRI 06/07/2023)
Vin de Savoie Chignin-Bergeron	jura_savoie	AOP	AOP	t	b	dgc	Vin de Savoie / Savoie	Chignin-Bergeron	1	0	arrêté du 14 juin 2023 (JORF 22/06/2023, BO-AGRI 06/07/2023)
Vin de Savoie Cruet	jura_savoie	AOP	AOP	t	b	dgc	Vin de Savoie / Savoie	Cruet	1	0	arrêté du 14 juin 2023 (JORF 22/06/2023, BO-AGRI 06/07/2023)
Vin de Savoie Crépy	jura_savoie	AOP	AOP	t	b	dgc	Vin de Savoie / Savoie	Crépy	1	0	arrêté du 14 juin 2023 (JORF 22/06/2023, BO-AGRI 06/07/2023)
Vin de Savoie Jongieux	jura_savoie	AOP	AOP	t	br	dgc	Vin de Savoie / Savoie	Jongieux	1	0	arrêté du 14 juin 2023 (JORF 22/06/2023, BO-AGRI 06/07/2023)
Vin de Savoie Marignan	jura_savoie	AOP	AOP	t	b	dgc	Vin de Savoie / Savoie	Marignan	1	0	arrêté du 14 juin 2023 (JORF 22/06/2023, BO-AGRI 06/07/2023)
Vin de Savoie Marin	jura_savoie	AOP	AOP	t	b	dgc	Vin de Savoie / Savoie	Marin	1	0	arrêté du 14 juin 2023 (JORF 22/06/2023, BO-AGRI 06/07/2023)
Vin de Savoie Montmélian	jura_savoie	AOP	AOP	t	b	dgc	Vin de Savoie / Savoie	Montmélian	1	0	arrêté du 14 juin 2023 (JORF 22/06/2023, BO-AGRI 06/07/2023)
Vin de Savoie Ripaille	jura_savoie	AOP	AOP	t	b	dgc	Vin de Savoie / Savoie	Ripaille	1	0	arrêté du 14 juin 2023 (JORF 22/06/2023, BO-AGRI 06/07/2023)
Vin de Savoie Saint-Jean-de-la-Porte	jura_savoie	AOP	AOP	t	r	dgc	Vin de Savoie / Savoie	Saint-Jean-de-la-Porte	1	0	arrêté du 14 juin 2023 (JORF 22/06/2023, BO-AGRI 06/07/2023)
Vin de Savoie Saint-Jeoire-Prieuré	jura_savoie	AOP	AOP	t	b	dgc	Vin de Savoie / Savoie	Saint-Jeoire-Prieuré	1	0	arrêté du 14 juin 2023 (JORF 22/06/2023, BO-AGRI 06/07/2023)
Montpeyroux	languedoc	AOP	AOP	t	r	aop		Languedoc Montpeyroux	1	14	arrêté du 11 août 2026 (JORF 15/08/2026, BO n°34 du 20/08/2026)
Côtes du Roussillon Villages Caramany	languedoc	AOP	AOP	t	r	dgc	Côtes du Roussillon Villages	Caramany	1	12	arrêté du 26 novembre 2025 (JORF 03/12/2025, BO n°50 du 11/12/2025)
Côtes du Roussillon Villages Latour-de-France	languedoc	AOP	AOP	t	r	dgc	Côtes du Roussillon Villages	Latour-de-France	1	12	arrêté du 26 novembre 2025 (JORF 03/12/2025, BO n°50 du 11/12/2025)
Côtes du Roussillon Villages Les Aspres	languedoc	AOP	AOP	t	r	dgc	Côtes du Roussillon Villages	Côtes du Roussillon Les Aspres;Les Aspres	1	12	arrêté du 26 novembre 2025 (JORF 03/12/2025, BO n°50 du 11/12/2025)
Côtes du Roussillon Villages Lesquerde	languedoc	AOP	AOP	t	r	dgc	Côtes du Roussillon Villages	Lesquerde	1	12	arrêté du 26 novembre 2025 (JORF 03/12/2025, BO n°50 du 11/12/2025)
Côtes du Roussillon Villages Tautavel	languedoc	AOP	AOP	t	r	dgc	Côtes du Roussillon Villages	Tautavel	1	12	arrêté du 26 novembre 2025 (JORF 03/12/2025, BO n°50 du 11/12/2025)
Languedoc Cabrières	languedoc	AOP	AOP	t	or	dgc	Languedoc	Cabrières	1	13	arrêté du 11 août 2026 (JORF 15/08/2026, BO n°34 du 20/08/2026)
Languedoc La Méjanelle	languedoc	AOP	AOP	t	r	dgc	Languedoc	La Méjanelle	1	13	arrêté du 11 août 2026 (JORF 15/08/2026, BO n°34 du 20/08/2026)
Languedoc Pézenas	languedoc	AOP	AOP	t	r	dgc	Languedoc	Pézenas	1	13	arrêté du 11 août 2026 (JORF 15/08/2026, BO n°34 du 20/08/2026)
Languedoc Quatourze	languedoc	AOP	AOP	t	r	dgc	Languedoc	Quatourze	1	13	arrêté du 11 août 2026 (JORF 15/08/2026, BO n°34 du 20/08/2026)
Languedoc Saint-Christol	languedoc	AOP	AOP	t	r	dgc	Languedoc	Saint-Christol	1	13	arrêté du 11 août 2026 (JORF 15/08/2026, BO n°34 du 20/08/2026)
Languedoc Saint-Drézéry	languedoc	AOP	AOP	t	r	dgc	Languedoc	Saint-Drézéry	1	13	arrêté du 11 août 2026 (JORF 15/08/2026, BO n°34 du 20/08/2026)
Languedoc Saint-Georges-d’Orques	languedoc	AOP	AOP	t	r	dgc	Languedoc	Saint-Georges-d’Orques	1	13	arrêté du 11 août 2026 (JORF 15/08/2026, BO n°34 du 20/08/2026)
Languedoc Saint-Saturnin	languedoc	AOP	AOP	t	or	dgc	Languedoc	Saint-Saturnin	1	13	arrêté du 11 août 2026 (JORF 15/08/2026, BO n°34 du 20/08/2026)
Languedoc Sommières	languedoc	AOP	AOP	t	r	dgc	Languedoc	Sommières	1	13	arrêté du 11 août 2026 (JORF 15/08/2026, BO n°34 du 20/08/2026)
Blanquette de Limoux	languedoc	AOP	AOP	e	b	dgc	Limoux	Limoux Blanquette de Limoux	1	2	décret n° 2011-1788 du 5 décembre 2011 (JORF 07/12/2011) — seul cahier des charges cité par la fiche INAO https://www.inao.gouv.fr/produit/limoux-blanquette-de-limoux-9586 ; modification temporaire Ares(2021)5742659 (récolte 2021, encépagement seulement)
Limoux méthode ancestrale	languedoc	AOP	AOP	a	b	dgc	Limoux	Blanquette méthode ancestrale;méthode ancestrale	1	2	décret n° 2011-1788 du 5 décembre 2011 (JORF 07/12/2011) — seul cahier des charges cité par la fiche INAO https://www.inao.gouv.fr/produit/limoux-blanquette-de-limoux-9586 ; modification temporaire Ares(2021)5742659 (récolte 2021, encépagement seulement)
Muscadet Sèvre et Maine Château-Thébaud	loire	AOP	AOP	t	b	dgc	Muscadet Sèvre et Maine	Château-Thébaud	1	7	arrêté du 26 novembre 2025 (JORF 29/11/2025, BO n°50 du 11/12/2025)
Muscadet Sèvre et Maine Clisson	loire	AOP	AOP	t	b	dgc	Muscadet Sèvre et Maine	Clisson	1	7	arrêté du 26 novembre 2025 (JORF 29/11/2025, BO n°50 du 11/12/2025)
Muscadet Sèvre et Maine Gorges	loire	AOP	AOP	t	b	dgc	Muscadet Sèvre et Maine	Gorges	1	7	arrêté du 26 novembre 2025 (JORF 29/11/2025, BO n°50 du 11/12/2025)
Muscadet Sèvre et Maine Goulaine	loire	AOP	AOP	t	b	dgc	Muscadet Sèvre et Maine	Goulaine	1	7	arrêté du 26 novembre 2025 (JORF 29/11/2025, BO n°50 du 11/12/2025)
Muscadet Sèvre et Maine Le Pallet	loire	AOP	AOP	t	b	dgc	Muscadet Sèvre et Maine	Le Pallet	1	7	arrêté du 26 novembre 2025 (JORF 29/11/2025, BO n°50 du 11/12/2025)
Muscadet Sèvre et Maine Monnières - Saint-Fiacre	loire	AOP	AOP	t	b	dgc	Muscadet Sèvre et Maine	Muscadet Sèvre et Maine Monnières-Saint-Fiacre;Monnières - Saint-Fiacre	1	7	arrêté du 26 novembre 2025 (JORF 29/11/2025, BO n°50 du 11/12/2025)
Muscadet Sèvre et Maine Mouzillon - Tillières	loire	AOP	AOP	t	b	dgc	Muscadet Sèvre et Maine	Muscadet Sèvre et Maine Mouzillon-Tillières;Mouzillon - Tillières	1	7	arrêté du 26 novembre 2025 (JORF 29/11/2025, BO n°50 du 11/12/2025)
Saumur Puy-Notre-Dame	loire	AOP	AOP	t	r	dgc	Saumur	Puy-Notre-Dame	1	4	arrêté du 13 mai 2026 (JORF 19/05/2026, BO n°21 du 21/05/2026)
Touraine Amboise	loire	AOP	AOP	t	bor	dgc	Touraine	Amboise	1	8	arrêté du 1er septembre 2025 (JORF 05/09/2025, BO n°37 du 11/09/2025)
Touraine Azay-le-Rideau	loire	AOP	AOP	t	bo	dgc	Touraine	Azay-le-Rideau	1	8	arrêté du 1er septembre 2025 (JORF 05/09/2025, BO n°37 du 11/09/2025)
Touraine Chenonceaux	loire	AOP	AOP	t	br	dgc	Touraine	Chenonceaux	1	8	arrêté du 1er septembre 2025 (JORF 05/09/2025, BO n°37 du 11/09/2025)
Touraine Mesland	loire	AOP	AOP	t	bor	dgc	Touraine	Mesland	1	8	arrêté du 1er septembre 2025 (JORF 05/09/2025, BO n°37 du 11/09/2025)
Touraine Oisly	loire	AOP	AOP	t	b	dgc	Touraine	Oisly	1	8	arrêté du 1er septembre 2025 (JORF 05/09/2025, BO n°37 du 11/09/2025)
Val de Loire Allier	loire	IGP	IGP	t	bor	dgc	Val de Loire	Allier	1	9	arrêté du 1er juillet 2025 (JORF 03/07/2025, BO du 10/07/2025)
Val de Loire Cher	loire	IGP	IGP	t	bor	dgc	Val de Loire	Cher	1	9	arrêté du 1er juillet 2025 (JORF 03/07/2025, BO du 10/07/2025)
Val de Loire Indre	loire	IGP	IGP	t	bor	dgc	Val de Loire	Indre	1	9	arrêté du 1er juillet 2025 (JORF 03/07/2025, BO du 10/07/2025)
Val de Loire Indre-et-Loire	loire	IGP	IGP	t	bor	dgc	Val de Loire	Indre-et-Loire	1	9	arrêté du 1er juillet 2025 (JORF 03/07/2025, BO du 10/07/2025)
Val de Loire Loir-et-Cher	loire	IGP	IGP	t	bor	dgc	Val de Loire	Loir-et-Cher	1	9	arrêté du 1er juillet 2025 (JORF 03/07/2025, BO du 10/07/2025)
Val de Loire Loire-Atlantique	loire	IGP	IGP	t	bor	dgc	Val de Loire	Loire-Atlantique	1	9	arrêté du 1er juillet 2025 (JORF 03/07/2025, BO du 10/07/2025)
Val de Loire Loiret	loire	IGP	IGP	t	bor	dgc	Val de Loire	Loiret	1	9	arrêté du 1er juillet 2025 (JORF 03/07/2025, BO du 10/07/2025)
Val de Loire Maine-et-Loire	loire	IGP	IGP	t	bor	dgc	Val de Loire	Maine-et-Loire	1	9	arrêté du 1er juillet 2025 (JORF 03/07/2025, BO du 10/07/2025)
Val de Loire Marches de Bretagne	loire	IGP	IGP	t	bor	dgc	Val de Loire	Marches de Bretagne	1	9	arrêté du 1er juillet 2025 (JORF 03/07/2025, BO du 10/07/2025)
Val de Loire Nièvre	loire	IGP	IGP	t	bor	dgc	Val de Loire	Nièvre	1	9	arrêté du 1er juillet 2025 (JORF 03/07/2025, BO du 10/07/2025)
Val de Loire Pays de Retz	loire	IGP	IGP	t	bor	dgc	Val de Loire	Pays de Retz	1	9	arrêté du 1er juillet 2025 (JORF 03/07/2025, BO du 10/07/2025)
Val de Loire Sarthe	loire	IGP	IGP	t	bor	dgc	Val de Loire	Sarthe	1	9	arrêté du 1er juillet 2025 (JORF 03/07/2025, BO du 10/07/2025)
Val de Loire Vendée	loire	IGP	IGP	t	bor	dgc	Val de Loire	Vendée	1	9	arrêté du 1er juillet 2025 (JORF 03/07/2025, BO du 10/07/2025)
Val de Loire Vienne	loire	IGP	IGP	t	bor	dgc	Val de Loire	Vienne	1	9	arrêté du 1er juillet 2025 (JORF 03/07/2025, BO du 10/07/2025)
Côtes de Provence Cru Sainte-Victoire	provence	AOP	AOP	t	or	dgc	Côtes de Provence	Côtes de Provence Sainte-Victoire;Cru Sainte-Victoire	1	6	arrêté du 27 avril 2026 (JORF 30/04/2026, BO n°19 du 07/05/2026)
Côtes de Provence Fréjus	provence	AOP	AOP	t	or	dgc	Côtes de Provence	Fréjus	1	6	arrêté du 27 avril 2026 (JORF 30/04/2026, BO n°19 du 07/05/2026)
Côtes de Provence La Londe	provence	AOP	AOP	t	bor	dgc	Côtes de Provence	La Londe	1	6	arrêté du 27 avril 2026 (JORF 30/04/2026, BO n°19 du 07/05/2026)
Côtes de Provence Notre-Dame des Anges	provence	AOP	AOP	t	or	dgc	Côtes de Provence	Notre-Dame des Anges	1	6	arrêté du 27 avril 2026 (JORF 30/04/2026, BO n°19 du 07/05/2026)
Côtes de Provence Pierrefeu	provence	AOP	AOP	t	or	dgc	Côtes de Provence	Pierrefeu	1	6	arrêté du 27 avril 2026 (JORF 30/04/2026, BO n°19 du 07/05/2026)
Ardèche Coteaux de l’Ardèche	rhone	IGP	IGP	t	bor	dgc	Ardèche	Coteaux de l’Ardèche	1	17	arrêté du 9 novembre 2020 (JORF 20/11/2020, BO n°50 du 10/12/2020)
Côtes du Rhône Villages Chusclan	rhone	AOP	AOP	t	or	dgc	Côtes du Rhône Villages	Chusclan	1	5	arrêté du 21 novembre 2024 (JORF 23/11/2024, BO n°48 du 28/11/2024)
Côtes du Rhône Villages Gadagne	rhone	AOP	AOP	t	r	dgc	Côtes du Rhône Villages	Gadagne	1	5	arrêté du 21 novembre 2024 (JORF 23/11/2024, BO n°48 du 28/11/2024)
Côtes du Rhône Villages Massif d'Uchaux	rhone	AOP	AOP	t	r	dgc	Côtes du Rhône Villages	Côtes du Rhône Villages Massif d’Uchaux;Massif d'Uchaux	1	5	arrêté du 21 novembre 2024 (JORF 23/11/2024, BO n°48 du 28/11/2024)
Côtes du Rhône Villages Nyons	rhone	AOP	AOP	t	r	dgc	Côtes du Rhône Villages	Nyons	1	5	arrêté du 21 novembre 2024 (JORF 23/11/2024, BO n°48 du 28/11/2024)
Côtes du Rhône Villages Plan de Dieu	rhone	AOP	AOP	t	r	dgc	Côtes du Rhône Villages	Plan de Dieu	1	5	arrêté du 21 novembre 2024 (JORF 23/11/2024, BO n°48 du 28/11/2024)
Côtes du Rhône Villages Puyméras	rhone	AOP	AOP	t	r	dgc	Côtes du Rhône Villages	Puyméras	1	5	arrêté du 21 novembre 2024 (JORF 23/11/2024, BO n°48 du 28/11/2024)
Côtes du Rhône Villages Roaix	rhone	AOP	AOP	t	bor	dgc	Côtes du Rhône Villages	Roaix	1	5	arrêté du 21 novembre 2024 (JORF 23/11/2024, BO n°48 du 28/11/2024)
Côtes du Rhône Villages Rochegude	rhone	AOP	AOP	t	bor	dgc	Côtes du Rhône Villages	Rochegude	1	5	arrêté du 21 novembre 2024 (JORF 23/11/2024, BO n°48 du 28/11/2024)
Côtes du Rhône Villages Rousset-les-Vignes	rhone	AOP	AOP	t	bor	dgc	Côtes du Rhône Villages	Rousset-les-Vignes	1	5	arrêté du 21 novembre 2024 (JORF 23/11/2024, BO n°48 du 28/11/2024)
Côtes du Rhône Villages Sablet	rhone	AOP	AOP	t	bor	dgc	Côtes du Rhône Villages	Sablet	1	5	arrêté du 21 novembre 2024 (JORF 23/11/2024, BO n°48 du 28/11/2024)
Côtes du Rhône Villages Saint-Andéol	rhone	AOP	AOP	t	r	dgc	Côtes du Rhône Villages	Saint-Andéol	1	5	arrêté du 21 novembre 2024 (JORF 23/11/2024, BO n°48 du 28/11/2024)
Côtes du Rhône Villages Saint-Gervais	rhone	AOP	AOP	t	bor	dgc	Côtes du Rhône Villages	Saint-Gervais	1	5	arrêté du 21 novembre 2024 (JORF 23/11/2024, BO n°48 du 28/11/2024)
Côtes du Rhône Villages Saint-Maurice	rhone	AOP	AOP	t	bor	dgc	Côtes du Rhône Villages	Saint-Maurice	1	5	arrêté du 21 novembre 2024 (JORF 23/11/2024, BO n°48 du 28/11/2024)
Côtes du Rhône Villages Saint-Pantaléon-les-Vignes	rhone	AOP	AOP	t	bor	dgc	Côtes du Rhône Villages	Saint-Pantaléon-les-Vignes	1	5	arrêté du 21 novembre 2024 (JORF 23/11/2024, BO n°48 du 28/11/2024)
Côtes du Rhône Villages Sainte-Cécile	rhone	AOP	AOP	t	r	dgc	Côtes du Rhône Villages	Sainte-Cécile	1	5	arrêté du 21 novembre 2024 (JORF 23/11/2024, BO n°48 du 28/11/2024)
Côtes du Rhône Villages Signargues	rhone	AOP	AOP	t	r	dgc	Côtes du Rhône Villages	Signargues	1	5	arrêté du 21 novembre 2024 (JORF 23/11/2024, BO n°48 du 28/11/2024)
Côtes du Rhône Villages Suze-la-Rousse	rhone	AOP	AOP	t	r	dgc	Côtes du Rhône Villages	Suze-la-Rousse	1	5	arrêté du 21 novembre 2024 (JORF 23/11/2024, BO n°48 du 28/11/2024)
Côtes du Rhône Villages Séguret	rhone	AOP	AOP	t	bor	dgc	Côtes du Rhône Villages	Séguret	1	5	arrêté du 21 novembre 2024 (JORF 23/11/2024, BO n°48 du 28/11/2024)
Côtes du Rhône Villages Vaison-la-Romaine	rhone	AOP	AOP	t	r	dgc	Côtes du Rhône Villages	Vaison-la-Romaine	1	5	arrêté du 21 novembre 2024 (JORF 23/11/2024, BO n°48 du 28/11/2024)
Côtes du Rhône Villages Valréas	rhone	AOP	AOP	t	bor	dgc	Côtes du Rhône Villages	Valréas	1	5	arrêté du 21 novembre 2024 (JORF 23/11/2024, BO n°48 du 28/11/2024)
Côtes du Rhône Villages Visan	rhone	AOP	AOP	t	bor	dgc	Côtes du Rhône Villages	Visan	1	5	arrêté du 21 novembre 2024 (JORF 23/11/2024, BO n°48 du 28/11/2024)
Vaucluse Aigues	rhone	IGP	IGP	t	bor	dgc	Vaucluse	Aigues	1	10	arrêté du 13 novembre 2023 (JORF 25/11/2023, BO n°49 du 07/12/2023)
Vaucluse Principauté d’Orange	rhone	IGP	IGP	t	bor	dgc	Vaucluse	Principauté d’Orange	1	10	arrêté du 13 novembre 2023 (JORF 25/11/2023, BO n°49 du 07/12/2023)`,APP_COMPL_ALIAS=[["Corbières-Boutenac","Boutenac",1,18],["Minervois-La Livinière","La Livinière",1,19],["Anjou Villages Brissac","Anjou Brissac",1,20]];
OENOTRACK_DEMARRAGE.recu("appellations");
