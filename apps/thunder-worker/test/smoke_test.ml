let assert_response request expected_body =
  let app = Thunder_worker_app.Routes.app |> Thunder_worker_app.Middleware.apply in
  let response = Thunder.Handler.run app request in
  if Thunder.Status.code (Thunder.Response.status response) <> 200 then failwith "expected 200";
  if Thunder.Response.body_string response <> expected_body then failwith "unexpected body"

let () =
  assert_response
    (Thunder.Request.make ~meth:Thunder.Method.GET ~url:"https://example.com/health"
       ~headers:Thunder.Headers.empty ~body:"" ())
    "{\"ok\":true}";
  assert_response
    (Thunder.Request.make ~meth:Thunder.Method.GET
       ~url:"https://example.com/items/123?expand=true" ~headers:Thunder.Headers.empty
       ~body:"" ())
    "{\"id\":\"123\",\"expand\":true}";
  assert_response
    (Thunder.Request.make ~meth:Thunder.Method.POST ~url:"https://example.com/transform-json"
       ~headers:Thunder.Headers.empty
       ~body:"{\"name\":\"Sam\",\"items\":[\"a\",\"b\",\"c\"]}" ())
    "{\"name\":\"SAM\",\"itemCount\":3,\"joined\":\"a,b,c\"}"
