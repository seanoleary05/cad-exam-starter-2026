/* eslint-disable import/extensions, import/no-absolute-path */
import { SQSHandler } from "aws-lambda";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { Order } from "../shared/types";

export const handler: SQSHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));
    for (const record of event.Records) {
    const recordBody = JSON.parse(record.body);        
    const snsMessage = JSON.parse(recordBody.Message); 
    if (snsMessage.Records) {
      for (const s3Message of snsMessage.Records) {
        const s3e = s3Message.s3;
        console.log("Rejected file: ", s3e.object.key);
      }
    }
  }
};
  

};
