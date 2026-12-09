/* eslint-disable import/extensions, import/no-absolute-path */
import { SNSHandler } from "aws-lambda";
import { PutCommand } from "@aws-sdk/lib-dynamodb";

import { DBEventItem, Event  } from "../shared/types";
import { createDDbDocClient } from "../shared/db";

const ddbDocClient = createDDbDocClient();

export const handler: SNSHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));
  for (const record of event.Records) {
    const ticketEvent: Event = JSON.parse(record.Sns.Message);

    const attrs = record.Sns.MessageAttributes;
    const venueType = attrs.venue_type?.Value as DBEventItem["venueType"];
    const eventType = attrs.event_type?.Value as DBEventItem["eventType"];

    const item: DBEventItem = {
      ...ticketEvent,
      venueType,
      eventType,
      ticketsSold: 0,
    };


    if (eventType !== "Concert" && eventType !== "Comedy" && eventType !== "Sport") {
          throw new Error(`Unsupported event type: ${eventType}`); // Seemingly stops an event from being added if ran
    }

    if (eventType === "Sport" && venueType === "Theatre") {
      throw new Error(`Cannot have a sport event in a theatre`);
    }

    await ddbDocClient.send(
      new PutCommand({
        TableName: process.env.TABLE_NAME,
        Item: item,
      })
    );
    console.log(`Stored event ${item.id}`);
  }
};
